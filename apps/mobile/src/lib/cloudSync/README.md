# Cloud sync

Devices sync a journal through the user's own Google Drive. Each device uploads
snapshots to Drive's hidden app folder (`drive.appdata`) and joins the other
devices' snapshots. There is no Tackbok server and no iCloud sync. Snapshots are
not end-to-end encrypted.

The rules live in the header comments of the files below; read those before
changing a file. This page holds what does not belong to a single file.

## Where things are

| Path                                        | What it does                                                            |
| ------------------------------------------- | ----------------------------------------------------------------------- |
| `v2/types.ts`, `clock.ts`                   | The data model, stamps, version vectors and the clock bound             |
| `v2/join.ts`, `ops.ts`, `view.ts`, `ids.ts` | Merging, local writes, what the app shows, title-derived IDs            |
| `v2/compact.ts`, `reissue.ts`               | Dropping deleted values; moving writes to a new device ID               |
| `v2/codec.ts`, `snapshot/caps.ts`           | The file format, its versioning rules and its limits                    |
| `storage/syncStamps.ts`, `v2State.ts`       | Stamping local writes; reading and writing the journal as a v2 state    |
| `storage/installBinding.ts`                 | A new device ID when the database was copied to another install         |
| `snapshot/sync/v2Engine.ts`                 | One sync pass, step by step                                             |
| `snapshot/sync/`                            | Backup history, media clean-up, mass-deletion guard, new-device repair  |
| `snapshot/drive/`, `snapshot/media/`        | Google Drive and verified file transfers                                |
| `auth/`, `runtime/`, `ui/`                  | Google sign-in, when sync runs (background included), what screens read |

## The two choices behind the model

The first design had one version vector per snapshot and dropped a deleted
record's values during the join. That join was not associative: devices could end
up with different text depending on the order they synced in, and could lose some.
The counterexamples are tests ("why v2 differs from the design report" in
`scripts/cloud-sync/v2-scenarios.test.ts`). So:

1. **Every record has its own version vector.** A snapshot without a record says
   nothing about it; absence is never a deletion.
2. **A deleted record keeps its values behind its tombstone** until compaction.
   Whether it is shown is decided when reading (`isLive`), not by the join.

Smaller choices that are easy to undo by accident:

- A record is live by its whole vector, including replaced values and writes that
  lost a last-writer-wins tie. A lost mood edit is still an edit the deleter had
  not seen.
- Equal values are collapsed only when reading. Collapsing them in the join is
  not associative.
- "Keep this one" writes the chosen value again under a new stamp, so two devices
  keeping different versions cannot erase each other's choice.
- Mood and date are last-writer-wins on purpose; titles, text and the profile
  keep concurrent versions.
- Removing a tag or attachment is an edit and beats a concurrent delete of the
  entry. Losing a tag because the tag itself was deleted is not an edit.
- A compacted entry that comes back keeps its original stamps, and `known` lists
  exactly what a copy holds. Writing the values again under new stamps would count
  as edits, and the entry would then survive a later delete.

## What the join relies on

Breaking one of these can lose journal data:

- A device that loses its local state gets a new device ID. IDs are never reused.
- An asset ID belongs to one owner forever. Two descriptors for one ID are refused
  (`asset-id-collision`).
- The capture of the local journal is exact. A tag, attachment or `ext` item that a
  record's vector covers but the record does not list reads as removed, so `ext`
  items this build does not understand must be stored and captured too.
- An attachment is stamped only once its blob is on Drive.
- A device publishes as soon as it has joined a vault, before its first local
  write.
- A state more than 7 days ahead of the local clock is refused.

## Changing the format

New fields go under `ext`, keyed by a feature the header declares; decoding refuses
any other unknown field. Older apps keep and join the items of an optional feature
they do not know. An unknown major version or required feature makes them pause and
ask for an update, so ship such a change on iOS and Android together.

## Known limits

- A "keep" at the same time as an edit of that same version asks the user to
  choose again. Nothing is lost.
- A device returning after 180 days can bring a deleted entry back in an older
  version than the one deleted.
- Titles of deleted tags and prompts stay in snapshots.
- The device roster only grows (cap 1,024). The cap of 64 versions per field is
  checked per state, so joining two states that are both at the cap can exceed it.
- `assertUniqueTitle` uses SQLite's `lower()`, which folds only ASCII, while the UI
  and `normalizeTitle` fold all of Unicode ("Äpfel" and "äpfel"). Prompt titles have
  repeated spaces inside them collapsed, tag names do not.
- Size: a synthetic 10,000-entry journal is about 9 MiB, or 2.1 MiB compressed. Writing
  stops at 64 MiB, 16 MiB compressed or 100,000 entries (`snapshot/caps.ts`): about
  68,000 such entries, fewer with many photos. Sync then pauses. Don't add a limit to
  reading that writing does not check: it makes backups unreadable. A few per-record
  ones remain, far above any real journal (4,096 tags or attachments on an entry, 64
  open profile versions, the length of IDs and media details). 2.0.0, and 2.0.1 without
  a later update, stop reading at 2,000,000 JSON values, about 29,000 such entries.

## Tests

From `apps/mobile`:

```sh
bun run cloud-sync:test
bun scripts/cloud-sync/v2-measure.ts   # snapshot size and time
# Ten times more random histories (slow):
SYNC_SIM_SCALE=10 bun test --parallel=4 scripts/cloud-sync
```

After changing `v2/`, run the tenfold simulation: it has found bugs the normal run
missed. It simulates 2–6 devices and checks that they agree and that no text,
entry, tag or "keep" is lost; `scripts/cloud-sync/sim/driver.ts` lists the rules.
Its generated histories do not check `ext` values. Deliberately broken joins in
the tests prove that they can fail.
