# Phase 2 historical validation

Source: Binance spot public klines, BTCUSDT ETHUSDT SOLUSDT, daily UTC 2024-01-01 through 2025-12-31, 731 bars each. 180 training / 90 testing, six complete folds per asset, last 11 bars unused. Candidate selection by training net return; 10/20/40 lookbacks, momentum and mean reversion. 15 bps each side. Long-only full allocation, forced liquidation per fold. Benchmark re-enters each fold. Results computed by reproducing committed JavaScript logic in a separate JS runtime, not native Node CLI. Six reproduced Phase 1 checks passed; native test runner unverified.

| Asset | Final $ | Benchmark return | Sharpe | Drawdown | Trades | Bootstrap 95% interval | Positive paths |
|---|---:|---:|---:|---:|---:|---|---:|
| BTC | 65.62 | 43.62% | -1.25 | 38.07% | 25 | -66.14% to 16.73% | 7.8% |
| ETH | 156.21 | -13.47% | 0.94 | 25.02% | 19 | -34.90% to 322.60% | 80.5% |
| SOL | 86.36 | -11.76% | -0.01 | 35.54% | 13 | -72.57% to 159.06% | 41.7% |

Bootstrap: 2000 circular 10-day block resamples per asset, seed 42. Descriptive only; does not account for selection uncertainty or changing regimes. No strategy meets Sharpe >1.5, drawdown <10%, 200 trades. Reject deployment. No live orders. Run `node research/run-validation.mjs` to reproduce with public endpoint access; CLI not independently executed yet. No raw data snapshot committed. Future work: risk sizing, untouched later holdout, benchmark-relative inference, cost stress and native CI.
