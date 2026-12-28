#!/usr/bin/env bash
# Brand & SYS-024 Evidence Hygiene Gate for quantum-osiris-portfolio (quantumosiris.com).
# Blocks `.sh1ft`, `10.1234/`, `mock-zenodo-`, and SYS-024 quarantined/retracted constants
# (`phi_estimation = 0.782`, `theta_lock`, `136-bit negentropy`, `0.7734`, `11D-CRSM`, `WardenClyffe`)
# across all application sources while allowing explicit forensic/errata/null-result disclosures
# (`lib/forensics*`, `ERRATA*`, `audit-*`, `C-000124`, `10.5281/zenodo.22870279`, `10.5281/zenodo.23213023`).

set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TARGET_DIR="${1:-$REPO_ROOT}"

HARD_MOCK_REGEX='(\.sh1ft|10\.1234/|mock-zenodo-)'
SYS024_REGEX='(phi_estimation[[:space:]]*=[[:space:]]*0\.782|\btheta_lock\b|136-bit[[:space:]]+negentropy|\b0\.7734\b|\b11D-CRSM\b|\bWardenClyffe\b)'

is_allowlisted_path() {
  local rel="$1"
  case "$rel" in
    lib/forensics*|*ERRATA*|*errata*|tests/audit-*|tests/*)
      return 0
      ;;
    *)
      return 1
      ;;
  esac
}

is_allowlisted_errata_disclosure() {
  local rel="$1"
  local line="$2"
  case "$rel" in
    lib/portfolio-data.ts|lib/research-data.ts)
      if [[ "$line" == *"Self-Correction"* || "$line" == *"Forensic audit"* || "$line" == *"SIMULATOR_NULL_RESULT"* || "$line" == *"C-000124"* || "$line" == *"Early Dec 2025"* ]]; then
        return 0
      fi
      ;;
  esac
  return 1
}

violations=0

SCAN_DIRS=()
for d in app components lib public src; do
  [[ -d "$TARGET_DIR/$d" ]] && SCAN_DIRS+=("$TARGET_DIR/$d")
done
if [[ "${#SCAN_DIRS[@]}" -eq 0 ]]; then
  SCAN_DIRS=("$TARGET_DIR")
fi

while IFS= read -r -d '' abs_file; do
  rel_file="${abs_file#"$TARGET_DIR"/}"

  if [[ "$rel_file" != tests/* ]]; then
    while IFS= read -r hit; do
      [[ -z "$hit" ]] && continue
      echo "[BRAND-HYGIENE][BANNED-TOKEN] ${rel_file}:${hit}" >&2
      violations=$((violations + 1))
    done < <(grep -niE "$HARD_MOCK_REGEX" "$abs_file" || true)
  fi

  if is_allowlisted_path "$rel_file"; then
    continue
  fi

  while IFS= read -r hit; do
    [[ -z "$hit" ]] && continue
    lineno="${hit%%:*}"
    content="${hit#*:}"
    if is_allowlisted_errata_disclosure "$rel_file" "$content"; then
      continue
    fi
    echo "[BRAND-HYGIENE][SYS-024] ${rel_file}:${lineno}: ${content}" >&2
    violations=$((violations + 1))
  done < <(grep -niE "$SYS024_REGEX" "$abs_file" || true)
done < <(find "${SCAN_DIRS[@]}" -type f \( -name '*.ts' -o -name '*.tsx' -o -name '*.js' -o -name '*.mjs' -o -name '*.json' -o -name '*.md' -o -name '*.css' \) -print0)

if [[ "$violations" -gt 0 ]]; then
  echo "[FATAL] Brand/SYS-024 hygiene gate detected ${violations} violation(s)." >&2
  exit 1
fi

echo "[OK] Brand & SYS-024 hygiene check passed (${TARGET_DIR})."
