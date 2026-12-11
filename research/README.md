# Quantitative research (Phase 1)

Offline only. No exchange connections or order execution. Run `node --test tests/quant-backtest.test.mjs`.

Import `backtest` or `holdout` from `quant-backtest.mjs`. Supply ascending, contiguous completed OHLC bars as `{time: epochMilliseconds, open: number, close: number}`. Defaults: hourly bars, $100 simulated capital, 20-bar lookback, 10 bps fees and 5 bps slippage per side. Long-only, full simulated allocation or cash. Signals use prior closes; fills use next open; final liquidation uses final close. Holdout is chronological 70/30 with prior bars available for warmup and fresh capital. Freeze parameters before evaluating holdout.

Limitations: no historical data ingestion, liquidity or partial fill model, benchmark, portfolio sizing, shorting, walk-forward optimization, or production integration yet. Sharpe uses zero risk-free rate and naive annualization; serial correlation can distort it. Profit factor is null when there are no losses. Synthetic tests do not establish profitability. Do not deploy or connect trading credentials.
