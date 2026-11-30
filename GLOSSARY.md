# Agent Tower

The language of a window that lists the running Claude Code sessions, shows which ones need their user, and answers their requests. Use these words in specs, reviews, comments and new names.

## Language

### Parts

**Daemon**:
The process that reads the sessions, decides each one's **State** and serves the **Widget**.
_Avoid_: Server, backend, collector

**Widget**:
The page that shows one **Row** per **Session**.
_Avoid_: Dashboard, UI, frontend

**Shell**:
The Windows window that hosts the **Widget** and keeps it on top.
_Avoid_: App, wrapper, host

### Sessions and their states

**Session**:
One running Claude Code conversation on this machine.
_Avoid_: Agent, instance, chat

**Row**:
The line the **Widget** shows for one **Session**.
_Avoid_: Card, entry, item

**State**:
What a **Session** is doing as the tower judges it: **Working**, **Asking**, **Done** or **Idle**.
_Avoid_: Status (that word belongs to the **Registry status**)

**Working**:
The **State** of a **Session** that is in the middle of its turn.
_Avoid_: Busy, running, active

**Asking**:
The **State** of a **Session** that cannot go on without its user: it needs a permission, asks a question, or waits for a plan to be approved.
_Avoid_: Prompt, waiting, blocked

**Probably asking**:
An **Asking** the tower infers but cannot prove; it is shown as a guess, never as fact.
_Avoid_: Asking (without the qualifier), uncertain prompt

**Done**:
The **State** of a **Session** that has finished its turn and is ready for the next instruction.
_Avoid_: Waiting, finished, ready

**Idle**:
The **State** of a **Session** that has been **Done** for longer than the user's chosen time.
_Avoid_: Sleeping, stale, inactive

**Registry status**:
What Claude Code itself reports about a **Session**. It is one input to the **State**, not the State: its value `waiting` means a dialog is open, which the tower calls **Asking**, and its `idle` covers both **Done** and **Idle**.
_Avoid_: State

**Hidden**:
A **Row** its user has taken out of the list; the **Session** itself is untouched and the Row can be shown again.
_Avoid_: Dismissed, crossed off, closed, removed

### Answering

**Request**:
One thing a **Session** asks its user for: a permission or the answer to a question.
_Avoid_: Prompt, dialog, ask

**Held request**:
A **Request** the **Daemon** keeps open so that it can be answered in the **Widget**.
_Avoid_: Pending request, queued request

**Decision**:
The user's answer to a **Held request**, given by a click that names it: allow, deny, or the chosen options of a question.
_Avoid_: Verdict, response

**No decision**:
What the **Daemon** answers when it does not decide: the **Session** then carries on as if the tower were not there and shows its own dialog. It is not a deny.
_Avoid_: Deny, skip, timeout, pass

**Answer hook**:
The one entry in Claude Code's settings through which a **Session** sends its **Requests** to the **Daemon**.
_Avoid_: Permission hook, the hook (when another tool's hook could be meant)

**Grace**:
The time the **Daemon** keeps a **Held request** after its **Session** stops showing an open dialog or drops out of sight, before it answers **No decision**.
_Avoid_: Timeout, delay
