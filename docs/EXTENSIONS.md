# Pi extensions

## Install

```bash
pi install git:github.com/arrebole/dotagent
```

## Extensions

### Subagents

Runs each subagent as an interactive `pi` in a [Rex](https://www.superlogical.com/rex/docs) pane beside the main agent, so you can watch it and type to it directly. The `subagents` tool is only registered when pi runs inside a Rex terminal.

| Action | Effect |
| --- | --- |
| `start` | Open a pane and run a task (at most 4 at once, no nesting) |
| `send` | Send a follow-up message |
| `read` | Get the latest report, including replies to you |
| `list` | Show all subagents |
| `close` | Close one pane, or `all` |

- **Model and thinking**: `start` accepts `model` and `thinking`. Each defaults to the main agent's current setting.
- **Layout**: panes open in the main agent's own Rex tab, to its right.
- **Reporting**: when a task finishes, the subagent's final message is delivered to the main agent automatically. If you press Escape and take over, the next run that completes is reported instead. Later turns you start yourself do not interrupt the main agent.
- **Cleanup**: the main agent closes panes it no longer needs. You can also run `/subagents`, close the pane, or quit pi inside it. Leaving the main session (quit, `/new`, `/resume`, fork) closes all of them; `/reload` keeps them.
- Subagents share the working directory, so avoid giving two of them the same files to edit.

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