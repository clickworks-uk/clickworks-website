import Link from "next/link";
import { requireEmployee } from "@/lib/auth/guards";
import { listAllTasks } from "@/lib/portal/queries";
import { Panel, Empty, Badge } from "@/components/portal/Panel";
import { PageHeader } from "@/components/portal/PageHeader";
import { shortDate, TASK_LABELS } from "@/lib/portal/format";
import { setTaskStatus } from "../actions";

/*
  Every client's tasks on one page, newest status first. Tasks are added on
  a client's own page — a task with no client is not a thing this portal
  has, so there is no "add" here.
*/
export default async function AllTasksPage() {
  await requireEmployee();
  const rows = await listAllTasks();

  const open = rows.filter((task) => task.status !== "done");
  const done = rows.filter((task) => task.status === "done");

  return (
    <>
      <PageHeader
        title="Tasks"
        description={`${open.length} open across every client.`}
      />

      <Panel title="Open">
        {open.length === 0 ? (
          <Empty>Nothing open.</Empty>
        ) : (
          <TaskList rows={open} />
        )}
      </Panel>

      {done.length ? (
        <Panel className="mt-5" title="Done" description={`${done.length} finished.`}>
          <TaskList rows={done} />
        </Panel>
      ) : null}
    </>
  );
}

type Row = Awaited<ReturnType<typeof listAllTasks>>[number];

function TaskList({ rows }: { rows: Row[] }) {
  const now = Date.now();

  return (
    <ul>
      {rows.map((task) => {
        const late =
          task.status !== "done" && task.dueOn && task.dueOn.getTime() < now;

        return (
          <li
            key={task.id}
            className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line px-5 py-3.5 last:border-b-0"
          >
            <div className="min-w-0 flex-1">
              <p className="text-[14px] font-medium text-ink">{task.title}</p>
              <p className="mt-0.5 text-[12px] text-ink-muted">
                <Link
                  href={`/portal/employee/clients/${task.clientId}`}
                  className="hover:text-ink hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent pointer-coarse:py-4"
                >
                  {task.clientName}
                </Link>
                {task.dueOn ? (
                  <span className={late ? "text-[#8c1d18]" : undefined}>
                    {" "}· {late ? "overdue" : "due"} {shortDate(task.dueOn)}
                  </span>
                ) : null}
                {task.assigneeName ? ` · ${task.assigneeName}` : ""}
              </p>
            </div>

            <Badge status={task.status} label={TASK_LABELS[task.status]} />

            <form action={setTaskStatus} className="flex items-center gap-2">
              <input type="hidden" name="taskId" value={task.id} />
              <label className="sr-only" htmlFor={`status-${task.id}`}>
                Status for {task.title}
              </label>
              <select
                id={`status-${task.id}`}
                name="status"
                defaultValue={task.status}
                className="pointer-coarse:min-h-11 rounded-lg border border-line bg-paper px-2.5 py-1.5 text-[13px] text-ink"
              >
                {Object.entries(TASK_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="rounded-full border border-line px-3.5 py-1.5 pointer-coarse:inline-flex pointer-coarse:min-h-11 pointer-coarse:items-center pointer-coarse:justify-center text-[13px] font-medium text-ink transition-colors hover:bg-paper-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                Save
              </button>
            </form>
          </li>
        );
      })}
    </ul>
  );
}
