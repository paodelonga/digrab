# Run and part states

A run on the fuckingfast tab is in exactly one phase, and each part is in exactly one status. Both are frozen sets of values in `digrab.user.js`, so a state that cannot happen cannot be written down.

## Run phase (`RUN_PHASE`)

| Phase | Meaning | Start button shows |
| --- | --- | --- |
| `idle` | Nothing started yet. | Start |
| `running` | Parts are being resolved. | Pause |
| `stopping` | Pause was pressed. The parts in progress are being canceled. | Disabled |
| `stopped` | Paused by the user, or stopped by a site change. | Resume |
| `finished` | Every part went through the queue. | Hidden, or Resume when parts are left |

```mermaid
stateDiagram-v2
  [*] --> idle
  idle --> running: Start, or a list the FitGirl tab confirmed
  running --> stopping: Pause
  stopping --> stopped: parts canceled
  stopped --> running: Resume
  running --> finished: queue empty
  running --> stopping: several odd pages in a row
  finished --> running: Retry failed, Resume
```

Resume continues a rate-limit countdown that was running, so the wait lasts as long as it would have.

## Part status (`PART_STATUS`)

The values double as the CSS class of the status dot.

| Status | Value | Meaning |
| --- | --- | --- |
| `QUEUED` | `pending` | Waiting for a free slot. |
| `WORKING` | `run` | A frame is open and the script is clicking. |
| `NEEDS_YOU` | `att` | A captcha or a check the user has to solve. The frame turns purple and shows at full size. |
| `RESOLVED` | `ok` | The direct link was read. |
| `FAILED` | `fail` | Timed out, removed, limited too many times or an error page. |

A part waiting out a rate-limit pause stays in the queue and shows "Waiting". It fails only after being limited `rateRetries` times (8).

## Where the code is

The phase lives in `state.phase` of the run. `start()` moves it to `running`, `stop()` to `stopping` (or `stopped` when nothing is running), and the end of the queue run sets `stopped` or `finished`. The label of the main button comes from the phase and the number of parts left.
