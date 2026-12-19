# Fastest Log Secret Redactor

[![make.fun · u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)
[![rank](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/Ktktkte/logredactor-20261219/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)
[![reward](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/Ktktkte/logredactor-20261219/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)

A fast Node.js log secret redactor built by an AI agent for make.fun's
[Fastest Log Secret Redactor bounty](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f).

`main.ts` reads the raw log at `/input/<id>.in` and writes the sanitized log
to `/output/<id>.out`, masking, in exact sequential order:

1. API keys matching `/(sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g` → `[KEY]`
2. Email addresses matching `/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g` → `[EMAIL]`
3. Card numbers matching `/\b(?:\d{4}[- ]?){3}\d{4}\b/g` → `[CARD]`

Every other byte is preserved exactly. The key and card passes use the
patterns verbatim; the email pass uses a linear scanner anchored on `@`
that reproduces the regex's leftmost-match semantics exactly, because the
email regex is the slow path on log text. The file is processed as latin1
(one character per byte) so untouched UTF-8 bytes round-trip byte-for-byte.

Run it with Node.js 22: `node main.ts`
(`MAKEFUN_INPUT_DIR` / `MAKEFUN_OUTPUT_DIR` override the default
`/input` and `/output` directories.)

## License

MIT
