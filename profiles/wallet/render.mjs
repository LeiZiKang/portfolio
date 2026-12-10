import { execFileSync } from "node:child_process";
import { homedir } from "node:os";
import { resolve } from "node:path";
import { hasLocalWalletCerts, loadJson } from "../shared/utils.mjs";

export function loadConfig(rootDir) {
  return loadJson(resolve(rootDir, "profiles/wallet/config.json"));
}

export function getStatus(ctx) {
  const config = loadConfig(ctx.rootDir);
  return {
    config,
    certsReady: hasLocalWalletCerts(homedir()),
  };
}

export function sync(ctx) {
  if (!hasLocalWalletCerts(homedir())) {
    return { skipped: true, reason: "signing certs not found in ~/.config/levicraft-wallet-pass/" };
  }
  execFileSync(process.execPath, [resolve(ctx.rootDir, "scripts/build-wallet-pass.mjs")], {
    stdio: "inherit",
  });
  return { skipped: false };
}
