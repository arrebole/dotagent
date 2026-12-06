# Pi extensions

## Install

```bash
pi install git:github.com/arrebole/dotagent
```

## Extensions

### Web search

Use pi's native login commands inside a session:

```text
/login api.exa.ai/default
/login api.tavily.com/default
/login api.firecrawl.dev/default
```

Alternatively, set `EXA_API_KEY`, `TAVILY_API_KEY`, and/or `FIRECRAWL_API_KEY` before starting pi. Stored credentials take priority over environment variables. All providers appear in pi's login interface without adding chat models to the model selector.

Pi stores credentials in `~/.pi/agent/auth.json`:

```json
{
  "api.firecrawl.dev/default": {
    "type": "api_key",
    "key": "YOUR_FIRECRAWL_API_KEY"
  },
  "api.exa.ai/default": {
    "type": "api_key",
    "key": "YOUR_EXA_API_KEY"
  },
  "api.tavily.com/default": {
    "type": "api_key",
    "key": "YOUR_TAVILY_API_KEY"
  }
}
```