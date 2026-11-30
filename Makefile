.DEFAULT_GOAL := help
NODE ?= node

.PHONY: help check test run demo
help:
	@printf '%s\n' 'make check  Environment and HTTP adapter' 'make test   All 14 tests' 'make run    HTTP API on port 8080' 'make demo   In-process HTTP demo'
check:
	$(NODE) --test tests/environment.test.js
test:
	$(NODE) --test
run:
	$(NODE) src/main.js --serve
demo:
	$(NODE) src/main.js
