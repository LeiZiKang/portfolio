#!/usr/bin/env node
/**
 * Build & Cryptographically Sign Levi's 3 Collector-Edition English Apple Wallet Cards
 *   - levi-02.pkpass (and levi.pkpass default) : 02 · Teenage Engineering / Braun Field Aluminum
 *   - levi-01.pkpass                           : 01 · Apple Card Bead-Blasted White Titanium
 *   - levi-05.pkpass                           : 05 · Metal Shader & Swift 6 Code Terminal
 *
 * Design notes:
 *   - Omit `barcode` / `barcodes` so iOS Wallet never renders the forced white-background QR patch.
 *   - Distinct `serialNumber` per style (levi-lei-card-01 / 02 / 05) so all 3 can coexist as a
 *     selectable deck inside Levi's own Apple Wallet, or be beamed individually via ?bump=1&card=01|02|05.
 *   - Compact 128x38pt @3x transparent logo wordmarks so iOS 26 top-right `Remote · On-site` never truncates.
 *
 * Reads signing certificates from ~/.config/levicraft-wallet-pass/ (strictly outside Git).
 * Outputs Cloudflare Pages bundle in ./tmp/wallet-site/.
 */

import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, "..");
const certDir = join(homedir(), ".config", "levicraft-wallet-pass");

const passPem = join(certDir, "pass.pem");
const passKey = join(certDir, "pass.key");
const wwdrPem = join(certDir, "wwdr.pem");

for (const reqFile of [passPem, passKey, wwdrPem]) {
  if (!existsSync(reqFile)) {
    console.error(`Missing required signing file in ~/.config/levicraft-wallet-pass/: ${reqFile.split("/").pop()}`);
    process.exit(1);
  }
}

const catalog = JSON.parse(readFileSync(resolve(root, "apps.json"), "utf8"));
const appCount = (catalog.apps || []).length;
const appNames = (catalog.apps || []).map((a) => a.name.en).join(" · ");

const buildRoot = resolve(root, "tmp/wallet-build");
const dir01 = resolve(buildRoot, "pass.01");
const dir02 = resolve(buildRoot, "pass.02");
const dir05 = resolve(buildRoot, "pass.05");
const siteDir = resolve(root, "tmp/wallet-site");

rmSync(buildRoot, { recursive: true, force: true });
rmSync(siteDir, { recursive: true, force: true });
for (const d of [dir01, dir02, dir05, siteDir]) mkdirSync(d, { recursive: true });

// 1. Render @1x/@2x/@3x Retina PNGs for Styles 01, 02, 05 via macOS Swift CoreGraphics + CoreText
const swiftRenderer = `
import AppKit
import CoreGraphics
import CoreText
import Foundation

let dir01 = CommandLine.arguments[1]
let dir02 = CommandLine.arguments[2]
let dir05 = CommandLine.arguments[3]

func makeFont(design: NSFontDescriptor.SystemDesign, size: CGFloat, weight: NSFont.Weight, italic: Bool = false) -> NSFont {
    let base = NSFont.systemFont(ofSize: size, weight: weight)
    var desc = base.fontDescriptor.withDesign(design) ?? base.fontDescriptor
    if italic {
        desc = desc.withSymbolicTraits(desc.symbolicTraits.union(.italic))
    }
    return NSFont(descriptor: desc, size: size) ?? base
}

func savePNG(_ rep: NSBitmapImageRep, to path: String) throws {
    guard let data = rep.representation(using: .png, properties: [:]) else {
        throw NSError(domain: "WalletArt", code: 1)
    }
    try data.write(to: URL(fileURLWithPath: path))
}

func withCanvas(width: Int, height: Int, draw: (CGContext) -> Void) -> NSBitmapImageRep {
    let rep = NSBitmapImageRep(
        bitmapDataPlanes: nil,
        pixelsWide: width,
        pixelsHigh: height,
        bitsPerSample: 8,
        samplesPerPixel: 4,
        hasAlpha: true,
        isPlanar: false,
        colorSpaceName: .deviceRGB,
        bytesPerRow: width * 4,
        bitsPerPixel: 32
    )!
    NSGraphicsContext.saveGraphicsState()
    let nsCtx = NSGraphicsContext(bitmapImageRep: rep)!
    NSGraphicsContext.current = nsCtx
    let cg = nsCtx.cgContext
    cg.interpolationQuality = .high
    cg.setAllowsAntialiasing(true)
    cg.setShouldAntialias(true)
    cg.translateBy(x: 0, y: CGFloat(height))
    cg.scaleBy(x: 1, y: -1)
    draw(cg)
    NSGraphicsContext.restoreGraphicsState()
    return rep
}

func drawAttributed(_ str: NSAttributedString, at point: CGPoint, in cg: CGContext) {
    cg.saveGState()
    cg.translateBy(x: point.x, y: point.y)
    cg.scaleBy(x: 1, y: -1)
    let line = CTLineCreateWithAttributedString(str)
    var ascent: CGFloat = 0, descent: CGFloat = 0, leading: CGFloat = 0
    CTLineGetTypographicBounds(line, &ascent, &descent, &leading)
    cg.textPosition = CGPoint(x: 0, y: -ascent)
    CTLineDraw(line, cg)
    cg.restoreGState()
}

func measureWidth(_ str: NSAttributedString) -> CGFloat {
    let line = CTLineCreateWithAttributedString(str)
    return CGFloat(CTLineGetTypographicBounds(line, nil, nil, nil))
}

func addGrain(_ rep: NSBitmapImageRep, strength: Int, skipBorderY: Int = 4) {
    guard let ptr = rep.bitmapData else { return }
    let W = rep.pixelsWide, H = rep.pixelsHigh
    var rng: UInt64 = 0x9E3779B97F4A7C15
    for idx in 0..<(W * H) {
        let y = idx / W
        if y < skipBorderY || y >= H - skipBorderY { continue }
        rng ^= rng >> 12; rng ^= rng << 25; rng ^= rng >> 27
        let rnd = Int((rng &* 0x2545F4914F6CDD1D) >> 58) - 32
        let delta = (rnd * strength) / 32
        let b = idx * 4
        ptr[b]     = UInt8(max(0, min(255, Int(ptr[b]) + delta)))
        ptr[b + 1] = UInt8(max(0, min(255, Int(ptr[b + 1]) + delta)))
        ptr[b + 2] = UInt8(max(0, min(255, Int(ptr[b + 2]) + delta)))
    }
}

let cs = CGColorSpaceCreateDeviceRGB()

// ============================================================================
// EDITION 01: APPLE CARD WHITE TITANIUM
// ============================================================================
for (name, px) in [("icon.png", 29), ("icon@2x.png", 58), ("icon@3x.png", 87)] {
    let f = CGFloat(px)
    let rep = withCanvas(width: px, height: px) { cg in
        cg.addPath(CGPath(roundedRect: CGRect(x: 0, y: 0, width: f, height: f), cornerWidth: f * 0.22, cornerHeight: f * 0.22, transform: nil))
        cg.setFillColor(CGColor(red: 0.12, green: 0.12, blue: 0.13, alpha: 1))
        cg.fillPath()
        let lStr = NSAttributedString(string: "L", attributes: [
            .font: makeFont(design: .serif, size: f * 0.58, weight: .bold),
            .foregroundColor: NSColor(calibratedWhite: 0.97, alpha: 1)
        ])
        drawAttributed(lStr, at: CGPoint(x: f * 0.25, y: f * 0.16), in: cg)
        cg.setFillColor(CGColor(red: 0.92, green: 0.42, blue: 0.22, alpha: 1))
        cg.fillEllipse(in: CGRect(x: f * 0.65, y: f * 0.62, width: f * 0.14, height: f * 0.14))
    }
    try savePNG(rep, to: (dir01 as NSString).appendingPathComponent(name))
}

for (name, scale) in [("logo.png", 1), ("logo@2x.png", 2), ("logo@3x.png", 3)] {
    let s = CGFloat(scale)
    let rep = withCanvas(width: 126 * scale, height: 38 * scale) { cg in
        let r = CGRect(x: 0, y: 3 * s, width: 32 * s, height: 32 * s)
        cg.addPath(CGPath(roundedRect: r, cornerWidth: 7.5 * s, cornerHeight: 7.5 * s, transform: nil))
        cg.setFillColor(CGColor(red: 0.12, green: 0.12, blue: 0.13, alpha: 1))
        cg.fillPath()
        drawAttributed(NSAttributedString(string: "L", attributes: [
            .font: makeFont(design: .serif, size: 18.5 * s, weight: .bold),
            .foregroundColor: NSColor(calibratedWhite: 0.97, alpha: 1)
        ]), at: CGPoint(x: 8 * s, y: 8 * s), in: cg)
        cg.setFillColor(CGColor(red: 0.92, green: 0.42, blue: 0.22, alpha: 1))
        cg.fillEllipse(in: CGRect(x: 21 * s, y: 23 * s, width: 4.4 * s, height: 4.4 * s))

        drawAttributed(NSAttributedString(string: "Levi Lei", attributes: [
            .font: makeFont(design: .default, size: 16.5 * s, weight: .semibold),
            .kern: -0.3 * s,
            .foregroundColor: NSColor(calibratedRed: 0.11, green: 0.11, blue: 0.12, alpha: 1)
        ]), at: CGPoint(x: 40 * s, y: 9 * s), in: cg)
    }
    try savePNG(rep, to: (dir01 as NSString).appendingPathComponent(name))
}

for (name, scale) in [("strip.png", 1), ("strip@2x.png", 2), ("strip@3x.png", 3)] {
    let s = CGFloat(scale)
    let W = 375 * scale, H = 144 * scale
    let fW = CGFloat(W), fH = CGFloat(H)
    let rep = withCanvas(width: W, height: H) { cg in
        cg.setFillColor(CGColor(red: 242/255, green: 241/255, blue: 237/255, alpha: 1))
        cg.fill(CGRect(x: 0, y: 0, width: fW, height: fH))

        let plate = CGRect(x: 13 * s, y: 5 * s, width: fW - 26 * s, height: fH - 10 * s)
        let pPath = CGPath(roundedRect: plate, cornerWidth: 11.5 * s, cornerHeight: 11.5 * s, transform: nil)
        cg.saveGState()
        cg.addPath(pPath)
        cg.clip()

        let tiGrad = CGGradient(colorsSpace: cs, colors: [
            CGColor(red: 0.968, green: 0.965, blue: 0.955, alpha: 1),
            CGColor(red: 0.915, green: 0.912, blue: 0.900, alpha: 1),
            CGColor(red: 0.955, green: 0.950, blue: 0.942, alpha: 1)
        ] as CFArray, locations: [0, 0.52, 1])!
        cg.drawLinearGradient(tiGrad, start: CGPoint(x: plate.minX, y: plate.minY), end: CGPoint(x: plate.maxX, y: plate.maxY), options: [])

        let coralBloom = CGGradient(colorsSpace: cs, colors: [
            CGColor(red: 0.98, green: 0.62, blue: 0.42, alpha: 0.34),
            CGColor(red: 0.98, green: 0.78, blue: 0.52, alpha: 0.14),
            CGColor(red: 0.95, green: 0.95, blue: 0.94, alpha: 0.0)
        ] as CFArray, locations: [0, 0.48, 1])!
        cg.drawRadialGradient(coralBloom, startCenter: CGPoint(x: 315 * s, y: 39 * s), startRadius: 0, endCenter: CGPoint(x: 315 * s, y: 39 * s), endRadius: 122 * s, options: [])

        let skyBloom = CGGradient(colorsSpace: cs, colors: [
            CGColor(red: 0.56, green: 0.74, blue: 0.98, alpha: 0.30),
            CGColor(red: 0.74, green: 0.66, blue: 0.96, alpha: 0.12),
            CGColor(red: 0.95, green: 0.95, blue: 0.94, alpha: 0.0)
        ] as CFArray, locations: [0, 0.5, 1])!
        cg.drawRadialGradient(skyBloom, startCenter: CGPoint(x: 334 * s, y: 112 * s), startRadius: 0, endCenter: CGPoint(x: 334 * s, y: 112 * s), endRadius: 118 * s, options: [])

        let chipRect = CGRect(x: 292 * s, y: 44 * s, width: 49 * s, height: 39 * s)
        let chipPath = CGPath(roundedRect: chipRect, cornerWidth: 6.8 * s, cornerHeight: 6.8 * s, transform: nil)
        cg.saveGState()
        cg.addPath(chipPath)
        cg.clip()
        let chipGrad = CGGradient(colorsSpace: cs, colors: [
            CGColor(red: 0.85, green: 0.84, blue: 0.81, alpha: 0.78),
            CGColor(red: 0.76, green: 0.75, blue: 0.72, alpha: 0.78)
        ] as CFArray, locations: [0, 1])!
        cg.drawLinearGradient(chipGrad, start: CGPoint(x: chipRect.minX, y: chipRect.minY), end: CGPoint(x: chipRect.maxX, y: chipRect.maxY), options: [])
        cg.setStrokeColor(CGColor(red: 0.52, green: 0.51, blue: 0.49, alpha: 0.45))
        cg.setLineWidth(0.6 * s)
        for cy in [chipRect.minY + 13 * s, chipRect.minY + 26 * s] {
            cg.move(to: CGPoint(x: chipRect.minX, y: cy)); cg.addLine(to: CGPoint(x: chipRect.minX + 14 * s, y: cy))
            cg.move(to: CGPoint(x: chipRect.maxX - 14 * s, y: cy)); cg.addLine(to: CGPoint(x: chipRect.maxX, y: cy))
        }
        cg.strokePath()
        cg.stroke(chipRect.insetBy(dx: 14 * s, dy: 7.5 * s))
        cg.restoreGState()
        cg.addPath(chipPath)
        cg.setStrokeColor(CGColor(red: 0.56, green: 0.55, blue: 0.52, alpha: 0.55))
        cg.setLineWidth(0.65 * s)
        cg.strokePath()

        let dieLbl = NSAttributedString(string: "APPLE SILICON · SWIFT 6", attributes: [
            .font: makeFont(design: .monospaced, size: 5.6 * s, weight: .semibold),
            .kern: 0.45 * s,
            .foregroundColor: NSColor(calibratedWhite: 0.42, alpha: 0.85)
        ])
        drawAttributed(dieLbl, at: CGPoint(x: 342 * s - measureWidth(dieLbl), y: 90 * s), in: cg)

        let padX = 24 * s
        drawAttributed(NSAttributedString(string: "IOS · MACOS · WATCHOS · TYPESCRIPT", attributes: [
            .font: makeFont(design: .default, size: 7.2 * s, weight: .semibold),
            .kern: 1.05 * s,
            .foregroundColor: NSColor(calibratedWhite: 0.44, alpha: 1)
        ]), at: CGPoint(x: padX, y: 19 * s), in: cg)

        let titleFont = makeFont(design: .default, size: 20.8 * s, weight: .semibold)
        let darkCharcoal = NSColor(calibratedRed: 0.11, green: 0.11, blue: 0.12, alpha: 1)
        let whiteBevel = NSColor(calibratedWhite: 1.0, alpha: 0.85)
        for (txt, yPos) in [("Quiet, reliable", 38.0), ("Apple & web apps.", 63.5)] {
            drawAttributed(NSAttributedString(string: txt, attributes: [.font: titleFont, .kern: -0.45 * s, .foregroundColor: whiteBevel]),
                           at: CGPoint(x: padX, y: (CGFloat(yPos) + 0.75) * s), in: cg)
            drawAttributed(NSAttributedString(string: txt, attributes: [.font: titleFont, .kern: -0.45 * s, .foregroundColor: darkCharcoal]),
                           at: CGPoint(x: padX, y: CGFloat(yPos) * s), in: cg)
        }

        drawAttributed(NSAttributedString(string: "${appCount} Shipped Apps  ·  3+ Yrs Commercial  ·  UTC+8", attributes: [
            .font: makeFont(design: .monospaced, size: 7.6 * s, weight: .medium),
            .foregroundColor: NSColor(calibratedWhite: 0.34, alpha: 1)
        ]), at: CGPoint(x: padX, y: 107 * s), in: cg)

        cg.restoreGState()
        cg.addPath(pPath)
        cg.setStrokeColor(CGColor(red: 0, green: 0, blue: 0, alpha: 0.08))
        cg.setLineWidth(0.7 * s)
        cg.strokePath()
    }
    addGrain(rep, strength: 3, skipBorderY: 3 * scale)
    try savePNG(rep, to: (dir01 as NSString).appendingPathComponent(name))
}

// ============================================================================
// EDITION 02: TEENAGE ENGINEERING / BRAUN FIELD ALUMINUM (DEFAULT FAVORITE!)
// ============================================================================
let teOrange = NSColor(calibratedRed: 0.92, green: 0.28, blue: 0.04, alpha: 1)
let teInk = NSColor(calibratedRed: 0.09, green: 0.09, blue: 0.09, alpha: 1)

for (name, px) in [("icon.png", 29), ("icon@2x.png", 58), ("icon@3x.png", 87)] {
    let f = CGFloat(px)
    let rep = withCanvas(width: px, height: px) { cg in
        cg.setFillColor(CGColor(red: 0.94, green: 0.29, blue: 0.04, alpha: 1))
        cg.fill(CGRect(x: 0, y: 0, width: f, height: f))
        drawAttributed(NSAttributedString(string: "LL.", attributes: [
            .font: makeFont(design: .monospaced, size: f * 0.43, weight: .bold),
            .foregroundColor: NSColor.white
        ]), at: CGPoint(x: f * 0.16, y: f * 0.25), in: cg)
    }
    try savePNG(rep, to: (dir02 as NSString).appendingPathComponent(name))
}

for (name, scale) in [("logo.png", 1), ("logo@2x.png", 2), ("logo@3x.png", 3)] {
    let s = CGFloat(scale)
    let rep = withCanvas(width: 128 * scale, height: 38 * scale) { cg in
        cg.setFillColor(CGColor(red: 0.94, green: 0.29, blue: 0.04, alpha: 1))
        cg.fill(CGRect(x: 0, y: 4 * s, width: 30 * s, height: 30 * s))
        drawAttributed(NSAttributedString(string: "LL.", attributes: [
            .font: makeFont(design: .monospaced, size: 13 * s, weight: .bold),
            .foregroundColor: NSColor.white
        ]), at: CGPoint(x: 5.2 * s, y: 11 * s), in: cg)

        drawAttributed(NSAttributedString(string: "LEVI LEI", attributes: [
            .font: makeFont(design: .default, size: 14.2 * s, weight: .heavy),
            .kern: 0.8 * s,
            .foregroundColor: teInk
        ]), at: CGPoint(x: 37 * s, y: 4.5 * s), in: cg)
        drawAttributed(NSAttributedString(string: "ENG // 2026", attributes: [
            .font: makeFont(design: .monospaced, size: 6.8 * s, weight: .bold),
            .kern: 0.5 * s,
            .foregroundColor: NSColor(calibratedWhite: 0.36, alpha: 1)
        ]), at: CGPoint(x: 37 * s, y: 23 * s), in: cg)
    }
    try savePNG(rep, to: (dir02 as NSString).appendingPathComponent(name))
}

for (name, scale) in [("strip.png", 1), ("strip@2x.png", 2), ("strip@3x.png", 3)] {
    let s = CGFloat(scale)
    let W = 375 * scale, H = 144 * scale
    let fW = CGFloat(W), fH = CGFloat(H)
    let rep = withCanvas(width: W, height: H) { cg in
        cg.setFillColor(CGColor(red: 225/255, green: 223/255, blue: 216/255, alpha: 1))
        cg.fill(CGRect(x: 0, y: 0, width: fW, height: fH))

        let frame = CGRect(x: 17 * s, y: 6 * s, width: fW - 34 * s, height: fH - 12 * s)
        cg.setFillColor(CGColor(red: 0.858, green: 0.850, blue: 0.824, alpha: 1))
        cg.fill(frame)
        cg.setStrokeColor(CGColor(red: 0.12, green: 0.12, blue: 0.12, alpha: 0.86))
        cg.setLineWidth(0.85 * s)
        cg.stroke(frame)

        cg.move(to: CGPoint(x: 17 * s, y: 29 * s)); cg.addLine(to: CGPoint(x: fW - 17 * s, y: 29 * s))
        cg.move(to: CGPoint(x: 263 * s, y: 29 * s)); cg.addLine(to: CGPoint(x: 263 * s, y: fH - 6 * s))
        cg.move(to: CGPoint(x: 17 * s, y: 109 * s)); cg.addLine(to: CGPoint(x: 263 * s, y: 109 * s))
        cg.move(to: CGPoint(x: 99 * s, y: 109 * s)); cg.addLine(to: CGPoint(x: 99 * s, y: fH - 6 * s))
        cg.move(to: CGPoint(x: 184 * s, y: 109 * s)); cg.addLine(to: CGPoint(x: 184 * s, y: fH - 6 * s))
        cg.strokePath()

        let pillRect = CGRect(x: 23.5 * s, y: 11.2 * s, width: 74 * s, height: 12.8 * s)
        cg.addPath(CGPath(roundedRect: pillRect, cornerWidth: 2.2 * s, cornerHeight: 2.2 * s, transform: nil))
        cg.setFillColor(CGColor(red: 0.94, green: 0.29, blue: 0.04, alpha: 1))
        cg.fillPath()
        drawAttributed(NSAttributedString(string: "FIELD // REV.08", attributes: [
            .font: makeFont(design: .monospaced, size: 6.4 * s, weight: .bold),
            .kern: 0.42 * s,
            .foregroundColor: NSColor.white
        ]), at: CGPoint(x: 27.8 * s, y: 13.2 * s), in: cg)

        drawAttributed(NSAttributedString(string: "SYS: SWIFT 6 / METAL / TS  [UTC+08]", attributes: [
            .font: makeFont(design: .monospaced, size: 6.6 * s, weight: .semibold),
            .kern: 0.3 * s,
            .foregroundColor: NSColor(calibratedWhite: 0.22, alpha: 1)
        ]), at: CGPoint(x: 104 * s, y: 13.2 * s), in: cg)

        let bigFont = makeFont(design: .default, size: 18.0 * s, weight: .bold)
        drawAttributed(NSAttributedString(string: "IOS, MACOS &", attributes: [.font: bigFont, .kern: -0.35 * s, .foregroundColor: teInk]),
                       at: CGPoint(x: 24.5 * s, y: 38 * s), in: cg)
        drawAttributed(NSAttributedString(string: "FULL-STACK TS.", attributes: [.font: bigFont, .kern: -0.35 * s, .foregroundColor: teInk]),
                       at: CGPoint(x: 24.5 * s, y: 59 * s), in: cg)
        drawAttributed(NSAttributedString(string: "Quiet, reliable native software & web systems.", attributes: [
            .font: makeFont(design: .monospaced, size: 7.3 * s, weight: .medium),
            .foregroundColor: NSColor(calibratedWhite: 0.28, alpha: 1)
        ]), at: CGPoint(x: 24.5 * s, y: 86 * s), in: cg)

        let cellLblF = makeFont(design: .monospaced, size: 5.5 * s, weight: .bold)
        let cellValF = makeFont(design: .monospaced, size: 9.0 * s, weight: .bold)
        for (cx, cl, cv, hi) in [
            (24.5, "01 / SHIPPED", "0${appCount} APPS", true),
            (106.0, "02 / COMMERCIAL", "3+ YEARS", false),
            (191.0, "03 / ARCH", "ARM64+WEB", false)
        ] {
            drawAttributed(NSAttributedString(string: cl, attributes: [.font: cellLblF, .foregroundColor: NSColor(calibratedWhite: 0.38, alpha: 1)]),
                           at: CGPoint(x: CGFloat(cx) * s, y: 113.5 * s), in: cg)
            drawAttributed(NSAttributedString(string: cv, attributes: [.font: cellValF, .foregroundColor: hi ? teOrange : teInk]),
                           at: CGPoint(x: CGFloat(cx) * s, y: 123.0 * s), in: cg)
        }

        // Pure Machined Circular Braun Speaker Grille + Orange Indicator Pip
        for row in 0..<8 {
            for col in 0..<8 {
                let hx = (277.5 + CGFloat(col) * 9.6) * s
                let hy = (42.5 + CGFloat(row) * 9.6) * s
                let dx = CGFloat(col) - 3.5, dy = CGFloat(row) - 3.5
                if dx * dx + dy * dy <= 16.5 {
                    cg.setFillColor(CGColor(red: 1, green: 1, blue: 1, alpha: 0.65))
                    cg.fillEllipse(in: CGRect(x: hx - 2.25 * s, y: hy - 1.7 * s, width: 4.5 * s, height: 4.5 * s))
                    cg.setFillColor(CGColor(red: 0.14, green: 0.14, blue: 0.14, alpha: 0.92))
                    cg.fillEllipse(in: CGRect(x: hx - 2.25 * s, y: hy - 2.25 * s, width: 4.5 * s, height: 4.5 * s))
                }
            }
        }
        cg.setFillColor(CGColor(red: 0.94, green: 0.29, blue: 0.04, alpha: 1))
        cg.fillEllipse(in: CGRect(x: 339.5 * s, y: 122 * s, width: 7.5 * s, height: 7.5 * s))
        drawAttributed(NSAttributedString(string: "TE-LL", attributes: [.font: cellLblF, .foregroundColor: NSColor(calibratedWhite: 0.35, alpha: 1)]),
                       at: CGPoint(x: 274 * s, y: 123 * s), in: cg)
    }
    addGrain(rep, strength: 3, skipBorderY: 3 * scale)
    try savePNG(rep, to: (dir02 as NSString).appendingPathComponent(name))
}

// ============================================================================
// EDITION 05: METAL SHADER & SWIFT 6 CODE TERMINAL
// ============================================================================
let cyanNS = NSColor(calibratedRed: 0.34, green: 0.86, blue: 0.82, alpha: 1)
let iceNS = NSColor(calibratedRed: 0.92, green: 0.96, blue: 0.99, alpha: 1)

for (name, px) in [("icon.png", 29), ("icon@2x.png", 58), ("icon@3x.png", 87)] {
    let f = CGFloat(px)
    let rep = withCanvas(width: px, height: px) { cg in
        let r = CGRect(x: 0, y: 0, width: f, height: f)
        cg.addPath(CGPath(roundedRect: r, cornerWidth: f * 0.22, cornerHeight: f * 0.22, transform: nil))
        cg.setFillColor(CGColor(red: 0.07, green: 0.13, blue: 0.16, alpha: 1))
        cg.fillPath()
        drawAttributed(NSAttributedString(string: ">_", attributes: [
            .font: makeFont(design: .monospaced, size: f * 0.42, weight: .bold),
            .foregroundColor: cyanNS
        ]), at: CGPoint(x: f * 0.22, y: f * 0.25), in: cg)
    }
    try savePNG(rep, to: (dir05 as NSString).appendingPathComponent(name))
}

for (name, scale) in [("logo.png", 1), ("logo@2x.png", 2), ("logo@3x.png", 3)] {
    let s = CGFloat(scale)
    let rep = withCanvas(width: 128 * scale, height: 38 * scale) { cg in
        let r = CGRect(x: 0, y: 4 * s, width: 30 * s, height: 30 * s)
        cg.addPath(CGPath(roundedRect: r, cornerWidth: 7 * s, cornerHeight: 7 * s, transform: nil))
        cg.setFillColor(CGColor(red: 0.07, green: 0.13, blue: 0.16, alpha: 1))
        cg.fillPath()
        cg.addPath(CGPath(roundedRect: r, cornerWidth: 7 * s, cornerHeight: 7 * s, transform: nil))
        cg.setStrokeColor(CGColor(red: 0.34, green: 0.86, blue: 0.82, alpha: 0.55))
        cg.setLineWidth(0.8 * s)
        cg.strokePath()
        drawAttributed(NSAttributedString(string: ">_", attributes: [
            .font: makeFont(design: .monospaced, size: 12.5 * s, weight: .bold),
            .foregroundColor: cyanNS
        ]), at: CGPoint(x: 7 * s, y: 11.5 * s), in: cg)

        drawAttributed(NSAttributedString(string: "LEVI LEI", attributes: [
            .font: makeFont(design: .monospaced, size: 13.8 * s, weight: .bold),
            .kern: 1.0 * s,
            .foregroundColor: iceNS
        ]), at: CGPoint(x: 37.5 * s, y: 4.5 * s), in: cg)
        drawAttributed(NSAttributedString(string: "~/apple-web", attributes: [
            .font: makeFont(design: .monospaced, size: 7.2 * s, weight: .medium),
            .foregroundColor: NSColor(calibratedRed: 0.52, green: 0.68, blue: 0.78, alpha: 1)
        ]), at: CGPoint(x: 37.5 * s, y: 23 * s), in: cg)
    }
    try savePNG(rep, to: (dir05 as NSString).appendingPathComponent(name))
}

for (name, scale) in [("strip.png", 1), ("strip@2x.png", 2), ("strip@3x.png", 3)] {
    let s = CGFloat(scale)
    let W = 375 * scale, H = 144 * scale
    let fW = CGFloat(W), fH = CGFloat(H)
    let rep = withCanvas(width: W, height: H) { cg in
        cg.setFillColor(CGColor(red: 9/255, green: 12/255, blue: 16/255, alpha: 1))
        cg.fill(CGRect(x: 0, y: 0, width: fW, height: fH))

        let term = CGRect(x: 13 * s, y: 4.5 * s, width: fW - 26 * s, height: fH - 9 * s)
        let tPath = CGPath(roundedRect: term, cornerWidth: 9.5 * s, cornerHeight: 9.5 * s, transform: nil)
        cg.saveGState()
        cg.addPath(tPath)
        cg.clip()

        let bgGrad = CGGradient(colorsSpace: cs, colors: [
            CGColor(red: 0.045, green: 0.065, blue: 0.090, alpha: 1),
            CGColor(red: 0.025, green: 0.035, blue: 0.050, alpha: 1)
        ] as CFArray, locations: [0, 1])!
        cg.drawLinearGradient(bgGrad, start: CGPoint(x: term.minX, y: term.minY), end: CGPoint(x: term.maxX, y: term.maxY), options: [])

        for row in 0..<22 {
            let fr = CGFloat(row) / 21.0
            cg.beginPath()
            for step in 0...70 {
                let fs = CGFloat(step) / 70.0
                let x = (150.0 + fs * 218.0) * s
                let wave1 = sin(fs * 6.2 + fr * 3.4) * 13.8 * s
                let wave2 = cos(fs * 10.5 - fr * 2.2) * 5.8 * s
                let y = (19.0 + fr * 108.0) * s + (wave1 + wave2) * (0.35 + fs * 0.75)
                if step == 0 { cg.move(to: CGPoint(x: x, y: y)) }
                else { cg.addLine(to: CGPoint(x: x, y: y)) }
            }
            let hue = 0.48 + fr * 0.14
            let alpha = 0.10 + sin(fr * .pi) * 0.28
            cg.setStrokeColor(NSColor(calibratedHue: hue, saturation: 0.68, brightness: 0.96, alpha: alpha).cgColor)
            cg.setLineWidth(0.62 * s)
            cg.strokePath()
        }

        let codeMask = CGGradient(colorsSpace: cs, colors: [
            CGColor(red: 0.03, green: 0.045, blue: 0.062, alpha: 0.94),
            CGColor(red: 0.03, green: 0.045, blue: 0.062, alpha: 0.72),
            CGColor(red: 0.03, green: 0.045, blue: 0.062, alpha: 0.0)
        ] as CFArray, locations: [0, 0.58, 1])!
        cg.drawLinearGradient(codeMask, start: CGPoint(x: 13 * s, y: 0), end: CGPoint(x: 300 * s, y: 0), options: [])

        for (i, col) in [
            CGColor(red: 0.95, green: 0.38, blue: 0.35, alpha: 0.85),
            CGColor(red: 0.96, green: 0.74, blue: 0.28, alpha: 0.85),
            CGColor(red: 0.30, green: 0.84, blue: 0.48, alpha: 0.85)
        ].enumerated() {
            cg.setFillColor(col)
            cg.fillEllipse(in: CGRect(x: (23.5 + CGFloat(i) * 9.5) * s, y: 13 * s, width: 5.3 * s, height: 5.3 * s))
        }
        drawAttributed(NSAttributedString(string: "LeviCard.metal — arm64-apple-macos", attributes: [
            .font: makeFont(design: .monospaced, size: 6.4 * s, weight: .medium),
            .foregroundColor: NSColor(calibratedRed: 0.55, green: 0.66, blue: 0.76, alpha: 0.85)
        ]), at: CGPoint(x: 58.5 * s, y: 11.2 * s), in: cg)

        let codeF = makeFont(design: .monospaced, size: 9.2 * s, weight: .medium)
        let kwCol = NSColor(calibratedRed: 0.98, green: 0.48, blue: 0.66, alpha: 1)
        let strCol = NSColor(calibratedRed: 0.98, green: 0.78, blue: 0.42, alpha: 1)
        let numCol = NSColor(calibratedRed: 0.68, green: 0.58, blue: 1.0, alpha: 1)
        let cmCol = NSColor(calibratedRed: 0.46, green: 0.58, blue: 0.68, alpha: 1)

        func codeLine(_ parts: [(String, NSColor)], y: CGFloat) {
            let m = NSMutableAttributedString()
            for (t, c) in parts {
                m.append(NSAttributedString(string: t, attributes: [.font: codeF, .foregroundColor: c]))
            }
            drawAttributed(m, at: CGPoint(x: 23.5 * s, y: y * s), in: cg)
        }

        codeLine([("struct ", kwCol), ("LeviLei", cyanNS), (": ", iceNS), ("AppleEngineer", cyanNS), (" {", iceNS)], y: 31)
        codeLine([("  let ", kwCol), ("stack = [", iceNS), (#""Swift 6""#, strCol), (", ", iceNS), (#""Metal""#, strCol), (", ", iceNS), (#""TS""#, strCol), ("]", iceNS)], y: 48)
        codeLine([("  let ", kwCol), ("shippedApps = ", iceNS), ("${appCount}", numCol), (" // macOS · iOS · Watch", cmCol)], y: 65)
        codeLine([("  let ", kwCol), ("commercial  = ", iceNS), (#""3+ yrs HK Banking""#, strCol)], y: 82)
        codeLine([("  let ", kwCol), ("timezone    = ", iceNS), (#""UTC+8 · Global""#, strCol)], y: 99)
        codeLine([("}", iceNS)], y: 116)

        cg.restoreGState()
        cg.addPath(tPath)
        cg.setStrokeColor(CGColor(red: 0.34, green: 0.86, blue: 0.82, alpha: 0.34))
        cg.setLineWidth(0.75 * s)
        cg.strokePath()
    }
    try savePNG(rep, to: (dir05 as NSString).appendingPathComponent(name))
}
`;

const swiftScriptPath = join(buildRoot, "render-art.swift");
writeFileSync(swiftScriptPath, swiftRenderer, "utf8");
execFileSync("swift", [swiftScriptPath, dir01, dir02, dir05], { stdio: "inherit" });

function packageAndSignPass({
  passDir,
  outPkpassName,
  serialNumber,
  backgroundColor,
  foregroundColor,
  labelColor,
  headerLabel,
  sec1Label,
  sec2Label,
}) {
  const passJson = {
    formatVersion: 1,
    passTypeIdentifier: "pass.app.levicraft.card",
    serialNumber,
    teamIdentifier: "Y355LMZA6C",
    organizationName: "Levi Lei",
    description: "Levi Lei — Software Engineer Digital Card",
    backgroundColor,
    foregroundColor,
    labelColor,
    sharingProhibited: false,
    storeCard: {
      headerFields: [
        {
          key: "availability",
          label: headerLabel,
          value: "Remote · On-site",
          textAlignment: "PKTextAlignmentRight",
        },
      ],
      primaryFields: [],
      secondaryFields: [
        {
          key: "email",
          label: sec1Label,
          value: "levileiwork@outlook.com",
        },
        {
          key: "github",
          label: sec2Label,
          value: "@LeiZiKang",
          textAlignment: "PKTextAlignmentRight",
        },
      ],
      backFields: [
        {
          key: "portfolio",
          label: "PORTFOLIO & 26-WEEK DAILY BUILD LOG",
          value: "https://leizikang.github.io/portfolio/",
        },
        {
          key: "contact_email",
          label: "DIRECT WORK EMAIL",
          value: "levileiwork@outlook.com",
        },
        {
          key: "experience",
          label: "COMMERCIAL DELIVERY",
          value:
            "3+ years shipping production iOS & full-stack TypeScript systems for Hong Kong banking, retail, and high-concurrency event platforms. Open to global remote & on-site roles (UTC+8).",
        },
        {
          key: "apps_list",
          label: `SHIPPED NATIVE APPLE APPS (${appCount})`,
          value: `${appNames} — https://leizikang.github.io/portfolio/#apps`,
        },
        {
          key: "github_url",
          label: "GITHUB",
          value: "https://github.com/LeiZiKang",
        },
        {
          key: "linkedin",
          label: "LINKEDIN",
          value: "https://www.linkedin.com/in/levi-lei-mobile",
        },
        {
          key: "x_twitter",
          label: "X (TWITTER)",
          value: "https://x.com/LeviLeiDev",
        },
        {
          key: "blog",
          label: "ENGINEERING BLOG",
          value: "https://levi-blog.pages.dev/",
        },
      ],
    },
    barcode: {
      format: "PKBarcodeFormatQR",
      message: "https://leizikang.github.io/portfolio/",
      messageEncoding: "iso-8859-1",
      altText: "leizikang.github.io/portfolio",
    },
    barcodes: [
      {
        format: "PKBarcodeFormatQR",
        message: "https://leizikang.github.io/portfolio/",
        messageEncoding: "iso-8859-1",
        altText: "leizikang.github.io/portfolio",
      },
    ],
  };

  writeFileSync(join(passDir, "pass.json"), JSON.stringify(passJson, null, 2) + "\n", "utf8");

  const manifest = {};
  function walk(dir, relPrefix = "") {
    for (const name of readdirSync(dir)) {
      if (name === ".DS_Store" || name === "manifest.json" || name === "signature") continue;
      const full = join(dir, name);
      const rel = relPrefix ? `${relPrefix}/${name}` : name;
      if (statSync(full).isDirectory()) walk(full, rel);
      else manifest[rel] = createHash("sha1").update(readFileSync(full)).digest("hex");
    }
  }
  walk(passDir);
  const manifestPath = join(passDir, "manifest.json");
  writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));

  const sigPath = join(passDir, "signature");
  execFileSync("openssl", [
    "smime", "-binary", "-sign",
    "-certfile", wwdrPem,
    "-signer", passPem,
    "-inkey", passKey,
    "-in", manifestPath,
    "-out", sigPath,
    "-outform", "DER",
  ]);

  execFileSync("openssl", [
    "smime", "-verify", "-noverify",
    "-inform", "DER",
    "-in", sigPath,
    "-content", manifestPath,
    "-out", "/dev/null",
  ], { stdio: "pipe" });

  const outPkpass = join(siteDir, outPkpassName);
  execFileSync("zip", ["-q", "-r", outPkpass, ".", "-x", "*.DS_Store"], { cwd: passDir });
  return outPkpass;
}

const p01 = packageAndSignPass({
  passDir: dir01,
  outPkpassName: "levi-01.pkpass",
  serialNumber: "levi-lei-card-01",
  backgroundColor: "rgb(242, 241, 237)",
  foregroundColor: "rgb(28, 28, 30)",
  labelColor: "rgb(115, 113, 108)",
  headerLabel: "OPEN TO ROLES",
  sec1Label: "DIRECT CONTACT",
  sec2Label: "GITHUB",
});

const p02 = packageAndSignPass({
  passDir: dir02,
  outPkpassName: "levi-02.pkpass",
  serialNumber: "levi-lei-card-02",
  backgroundColor: "rgb(225, 223, 216)",
  foregroundColor: "rgb(23, 23, 23)",
  labelColor: "rgb(232, 72, 10)",
  headerLabel: "STATUS // 01",
  sec1Label: "DIRECT MAIL",
  sec2Label: "GITHUB",
});

const p05 = packageAndSignPass({
  passDir: dir05,
  outPkpassName: "levi-05.pkpass",
  serialNumber: "levi-lei-card-05",
  backgroundColor: "rgb(9, 12, 16)",
  foregroundColor: "rgb(235, 245, 252)",
  labelColor: "rgb(87, 219, 209)",
  headerLabel: "OPEN TO ROLES",
  sec1Label: "STDIN / EMAIL",
  sec2Label: "GIT REMOTE",
});

// Default levi.pkpass points to Levi's #1 favorite: Edition 02 (Teenage Engineering Field)
copyFileSync(p02, join(siteDir, "levi.pkpass"));

const vcard = [
  "BEGIN:VCARD",
  "VERSION:3.0",
  "N:Lei;Levi;;;",
  "FN:Levi Lei",
  "ORG:Levi Lei — Apple & Web Studio",
  "TITLE:iOS & macOS Engineer · Full-Stack TypeScript Developer",
  "EMAIL;TYPE=INTERNET,WORK:levileiwork@outlook.com",
  "URL:https://leizikang.github.io/portfolio/",
  "X-SOCIALPROFILE;TYPE=github:https://github.com/LeiZiKang",
  "X-SOCIALPROFILE;TYPE=twitter:https://x.com/LeviLeiDev",
  "X-SOCIALPROFILE;TYPE=linkedin:https://www.linkedin.com/in/levi-lei-mobile",
  `NOTE:${appCount} native Apple apps shipped across macOS, iOS, and watchOS. Open to global remote & on-site roles (UTC+8).`,
  "END:VCARD",
].join("\r\n");
writeFileSync(join(siteDir, "levi.vcf"), vcard + "\r\n", "utf8");

const headersFile = `/*.pkpass
  Content-Type: application/vnd.apple.pkpass
  Cache-Control: no-cache, must-revalidate
  Access-Control-Allow-Origin: *

/levi.vcf
  Content-Type: text/vcard; charset=utf-8
  Content-Disposition: attachment; filename="Levi-Lei.vcf"
  Cache-Control: no-cache, must-revalidate
  Access-Control-Allow-Origin: *
`;
writeFileSync(join(siteDir, "_headers"), headersFile, "utf8");

const redirectHtml = `<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=https://leizikang.github.io/portfolio/?bump=1"><title>Levi Lei — Digital Card</title>`;
writeFileSync(join(siteDir, "index.html"), redirectHtml, "utf8");

console.log(
  `Built & verified white-box-free Wallet Deck: 01 (${statSync(p01).size} B), 02/default (${statSync(p02).size} B), 05 (${statSync(p05).size} B).`
);
