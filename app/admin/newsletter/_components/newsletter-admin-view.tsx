import Link from "next/link"
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileWarning,
  Inbox,
  Lock,
  Mail,
  ShieldAlert,
  ShieldCheck,
  Users,
  XCircle
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import type { SelectNlIssue, SelectNlItem } from "@/db/schema/newsletter-schema"
import {
  ISSUE_KIND_LABELS,
  ISSUE_STATUS_LABELS,
  formatAdminDateTime,
  selectAdminIssue,
  type AdminIssueSummary,
  type AdminKillSwitchSummary,
  type AdminNewsletterOverview
} from "@/lib/newsletter/admin-overview-model"
import { cn } from "@/lib/utils"
import { DryRunPreview } from "./dry-run-preview"

interface NewsletterAdminViewProps {
  overview: AdminNewsletterOverview
  selectedIssueId?: string | null
}

const ISSUE_STATUS_STYLES: Record<SelectNlIssue["status"], string> = {
  draft: "border-slate-200 bg-slate-100 text-slate-800",
  gated: "border-teal-200 bg-teal-50 text-teal-900",
  held: "border-red-200 bg-red-50 text-red-900",
  dry_run: "border-sky-200 bg-sky-50 text-sky-900",
  canary_sending: "border-indigo-200 bg-indigo-50 text-indigo-900",
  canary_wait: "border-amber-200 bg-amber-50 text-amber-900",
  sending: "border-indigo-200 bg-indigo-50 text-indigo-900",
  sent: "border-emerald-200 bg-emerald-50 text-emerald-900",
  paused: "border-amber-300 bg-amber-100 text-amber-950",
  aborted: "border-red-300 bg-red-100 text-red-950"
}

const CONFIDENCE_STYLES: Record<SelectNlItem["confidence"], string> = {
  high: "border-emerald-200 bg-emerald-50 text-emerald-900",
  medium: "border-amber-200 bg-amber-50 text-amber-900",
  low: "border-red-200 bg-red-50 text-red-900"
}

const ITEM_STATUS_STYLES: Record<SelectNlItem["status"], string> = {
  candidate: "border-slate-200 bg-slate-100 text-slate-800",
  verified: "border-emerald-200 bg-emerald-50 text-emerald-900",
  page_updated: "border-teal-200 bg-teal-50 text-teal-900",
  held: "border-red-200 bg-red-50 text-red-900",
  published: "border-sky-200 bg-sky-50 text-sky-900",
  retracted: "border-slate-300 bg-slate-200 text-slate-800"
}

function StatusChip({
  label,
  className
}: {
  label: string
  className: string
}) {
  return (
    <Badge
      variant="outline"
      className={cn("whitespace-nowrap font-medium", className)}
    >
      {label}
    </Badge>
  )
}

function IssueStatusChip({ status }: { status: SelectNlIssue["status"] }) {
  return (
    <StatusChip
      label={ISSUE_STATUS_LABELS[status]}
      className={ISSUE_STATUS_STYLES[status]}
    />
  )
}

function formatRecipientHeadline(issue: AdminIssueSummary): {
  primary: string
  secondary: string
} {
  if (issue.sendCounts.total > 0) {
    const parts: string[] = []
    if (issue.sendCounts.delivered > 0) {
      parts.push(`${issue.sendCounts.delivered} delivered`)
    }
    if (issue.sendCounts.bounced > 0) {
      parts.push(`${issue.sendCounts.bounced} bounced`)
    }
    if (issue.sendCounts.complained > 0) {
      parts.push(`${issue.sendCounts.complained} complained`)
    }
    if (issue.sendCounts.queued > 0) {
      parts.push(`${issue.sendCounts.queued} queued`)
    }
    if (issue.sendCounts.failed > 0) {
      parts.push(`${issue.sendCounts.failed} failed`)
    }
    if (issue.sendCounts.suppressed > 0) {
      parts.push(`${issue.sendCounts.suppressed} suppressed`)
    }
    if (issue.sendCounts.skipped > 0) {
      parts.push(`${issue.sendCounts.skipped} skipped`)
    }
    return {
      primary: `${issue.sendCounts.countedSent.toLocaleString("en-US")} sent / ${issue.sendCounts.total.toLocaleString("en-US")} rows`,
      secondary: parts.length > 0 ? parts.join(" · ") : "Real send rows"
    }
  }

  if (issue.dryRunReport?.recipientSummary) {
    const eligible = issue.dryRunReport.recipientSummary.eligibleSubscribers
    return {
      primary: `${eligible.toLocaleString("en-US")} eligible (dry run)`,
      secondary: "0 sent — dry run does not deliver"
    }
  }

  return {
    primary: "0 sent",
    secondary: "No send rows"
  }
}

function formatControlState(
  status:
    | AdminKillSwitchSummary["dbFlag"]
    | AdminKillSwitchSummary["envFlag"]
    | AdminKillSwitchSummary["postalAddressStatus"]
    | AdminKillSwitchSummary["senderIdentityStatus"]
): { label: string; ok: boolean } {
  switch (status) {
    case "enabled":
      return { label: "On", ok: true }
    case "configured":
      return { label: "Configured", ok: true }
    case "disabled":
      return { label: "Off", ok: false }
    case "incomplete":
      return { label: "Incomplete", ok: false }
    case "missing":
      return { label: "Missing", ok: false }
    case "error":
      return { label: "Read error", ok: false }
  }
}

function buildIssueHref(issueId: string): string {
  return `/admin/newsletter?issue=${encodeURIComponent(issueId)}#issue-detail`
}

export function NewsletterAdminView({
  overview,
  selectedIssueId
}: NewsletterAdminViewProps) {
  const { killSwitch, planCap, issues, subscribers, loadError } = overview
  const selectedIssue = selectAdminIssue(issues, selectedIssueId)

  const heldCount = issues.filter(
    issue =>
      issue.status === "held" ||
      issue.status === "paused" ||
      issue.status === "aborted"
  ).length
  const dryRunCount = issues.filter(issue => issue.status === "dry_run").length
  const sentCount = issues.filter(issue => issue.status === "sent").length

  const remaining = killSwitch.dryRunIssuesRemaining
  const targetTotal = killSwitch.dryRunTargetTotal
  const dryRunsCompleted =
    remaining === null
      ? 0
      : Math.min(targetTotal, Math.max(0, targetTotal - remaining))

  const dbControl = formatControlState(killSwitch.dbFlag)
  const envControl = formatControlState(killSwitch.envFlag)
  const postalControl = formatControlState(killSwitch.postalAddressStatus)
  const senderControl = formatControlState(killSwitch.senderIdentityStatus)

  return (
    <div className="min-w-0 space-y-6 md:px-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Newsletter
            </h1>
            <Badge
              variant="outline"
              className="gap-1 border-slate-300 bg-white text-slate-700"
            >
              <Lock className="size-3" aria-hidden="true" />
              Read-only overview
            </Badge>
          </div>
          <p className="text-muted-foreground text-sm">
            Weekly digest dry runs, send-gate outcomes, held issue reasons, and
            live kill-switch status for PitLane Travel.
          </p>
        </div>
      </div>

      {loadError ? (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950"
        >
          <AlertTriangle
            className="mt-0.5 size-4 shrink-0 text-amber-700"
            aria-hidden="true"
          />
          <div className="min-w-0">
            <div className="font-semibold">Partial data notice</div>
            <p className="mt-0.5 break-words">{loadError}</p>
          </div>
        </div>
      ) : null}

      {planCap.warnings.length > 0 ? (
        <div
          role="status"
          className="flex items-start gap-3 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950"
        >
          <AlertTriangle
            className="mt-0.5 size-4 shrink-0 text-amber-700"
            aria-hidden="true"
          />
          <div className="min-w-0">
            <div className="font-semibold">
              Resend free-plan send cap warning
            </div>
            <ul className="mt-1 list-disc space-y-1 pl-5 text-amber-900">
              {planCap.warnings.map(warning => (
                <li key={warning.code} className="break-words">
                  {warning.message}
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}

      <section aria-label="Newsletter at-a-glance status">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-slate-700">
                Sending allowed
              </CardTitle>
              {killSwitch.sendingAllowed ? (
                <ShieldCheck
                  className="size-4 text-emerald-600"
                  aria-hidden="true"
                />
              ) : (
                <ShieldAlert
                  className="size-4 text-red-600"
                  aria-hidden="true"
                />
              )}
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-bold text-slate-900">
                  {killSwitch.sendingAllowed ? "Yes" : "No"}
                </span>
                <StatusChip
                  label={killSwitch.sendingAllowed ? "Open" : "Blocked"}
                  className={
                    killSwitch.sendingAllowed
                      ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                      : "border-red-200 bg-red-50 text-red-900"
                  }
                />
              </div>
              <p className="text-muted-foreground mt-1 text-xs">
                {killSwitch.sendingAllowed
                  ? "All kill-switch and footer checks pass"
                  : `${killSwitch.reasons.length} active blocker${killSwitch.reasons.length === 1 ? "" : "s"}`}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-slate-700">
                Dry-run counter
              </CardTitle>
              <Clock className="size-4 text-sky-600" aria-hidden="true" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">
                {remaining === null
                  ? "Unknown"
                  : `${remaining} of ${targetTotal}`}
              </div>
              <p className="text-muted-foreground mt-1 text-xs">
                {remaining === null
                  ? "Settings row unavailable"
                  : remaining > 0
                    ? `${remaining} dry-run issue${remaining === 1 ? "" : "s"} remaining before real sends`
                    : "All 3 dry-run issues completed"}
              </p>
              <div
                className="mt-3 grid grid-cols-3 gap-1.5"
                role="img"
                aria-label={
                  remaining === null
                    ? "Dry-run progress unknown"
                    : `${dryRunsCompleted} of ${targetTotal} dry runs completed`
                }
              >
                {Array.from({ length: targetTotal }, (_, index) => (
                  <div
                    key={index}
                    className={cn(
                      "h-1.5 rounded-full",
                      index < dryRunsCompleted ? "bg-sky-600" : "bg-slate-200"
                    )}
                  />
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-slate-700">
                Tracked issues
              </CardTitle>
              <Mail
                className="text-muted-foreground size-4"
                aria-hidden="true"
              />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">
                {issues.length.toLocaleString("en-US")}
              </div>
              <p className="text-muted-foreground mt-1 text-xs">
                {dryRunCount} dry run · {heldCount} held/stopped · {sentCount}{" "}
                sent
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-slate-700">
                Subscribers &amp; cap
              </CardTitle>
              <Users
                className="text-muted-foreground size-4"
                aria-hidden="true"
              />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">
                {subscribers.active.toLocaleString("en-US")} active
              </div>
              <p className="text-muted-foreground mt-1 text-xs">
                {subscribers.pending.toLocaleString("en-US")} pending · Cap{" "}
                {`${planCap.dailyCap.toLocaleString("en-US")}/day · ${planCap.monthlyCap.toLocaleString("en-US")}/month`}
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <CardTitle className="text-lg">
                Kill-switch &amp; safety controls
              </CardTitle>
              <CardDescription>
                Live read-only view of every requirement needed before bulk
                newsletter sending is allowed.
              </CardDescription>
            </div>
            <StatusChip
              label={
                killSwitch.sendingAllowed
                  ? "Sending allowed: Yes"
                  : "Sending allowed: No"
              }
              className={
                killSwitch.sendingAllowed
                  ? "border-emerald-300 bg-emerald-50 px-3 py-1 text-sm text-emerald-900"
                  : "border-red-300 bg-red-50 px-3 py-1 text-sm text-red-900"
              }
            />
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {!killSwitch.sendingAllowed ? (
            <div className="rounded-lg border border-red-200 bg-red-50/70 p-4 text-sm text-red-950">
              <div className="flex items-center gap-2 font-semibold">
                <ShieldAlert
                  className="size-4 shrink-0 text-red-700"
                  aria-hidden="true"
                />
                <span>Sending allowed: No</span>
              </div>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-red-900">
                {killSwitch.reasonMessages.map(message => (
                  <li key={message} className="break-words">
                    {message}
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-4 text-sm text-emerald-950">
              <div className="flex items-center gap-2 font-semibold">
                <ShieldCheck
                  className="size-4 shrink-0 text-emerald-700"
                  aria-hidden="true"
                />
                <span>Sending allowed: Yes</span>
              </div>
              <p className="mt-1 text-emerald-900">
                Database flag, environment flag, postal address, and sender
                identity are all enabled.
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <div className="min-w-0 rounded-lg border bg-white p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  DB flag
                </span>
                <StatusChip
                  label={dbControl.label}
                  className={
                    dbControl.ok
                      ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                      : "border-red-200 bg-red-50 text-red-900"
                  }
                />
              </div>
              <div className="mt-2 break-all font-mono text-xs text-slate-700">
                nl_settings.sending_enabled
              </div>
              <p className="text-muted-foreground mt-1 text-xs">
                {killSwitch.dbFlag === "enabled"
                  ? "Enabled in database."
                  : killSwitch.dbFlag === "disabled"
                    ? "Disabled in database."
                    : killSwitch.dbFlag === "missing"
                      ? "Settings row missing."
                      : "Database read failed (fail-closed)."}
              </p>
            </div>

            <div className="min-w-0 rounded-lg border bg-white p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Env flag
                </span>
                <StatusChip
                  label={envControl.label}
                  className={
                    envControl.ok
                      ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                      : "border-red-200 bg-red-50 text-red-900"
                  }
                />
              </div>
              <div className="mt-2 break-all font-mono text-xs text-slate-700">
                NEWSLETTER_SENDING_ENABLED
              </div>
              <p className="text-muted-foreground mt-1 text-xs">
                {killSwitch.envFlag === "enabled"
                  ? 'Set to "true".'
                  : 'Not set to "true".'}
              </p>
            </div>

            <div className="min-w-0 rounded-lg border bg-white p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Postal address
                </span>
                <StatusChip
                  label={postalControl.label}
                  className={
                    postalControl.ok
                      ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                      : "border-amber-200 bg-amber-50 text-amber-900"
                  }
                />
              </div>
              <div className="mt-2 whitespace-pre-line break-words text-xs font-medium text-slate-800">
                {killSwitch.postalAddressDisplay ?? "Missing postal address"}
              </div>
              <p className="text-muted-foreground mt-1 text-xs">
                {killSwitch.postalAddressStatus === "configured"
                  ? "Postal address set for Gate 6."
                  : "Real sends stay blocked until a postal address is configured."}
              </p>
            </div>

            <div className="min-w-0 rounded-lg border bg-white p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Sender identity
                </span>
                <StatusChip
                  label={senderControl.label}
                  className={
                    senderControl.ok
                      ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                      : "border-red-200 bg-red-50 text-red-900"
                  }
                />
              </div>
              <div className="mt-2 break-words text-xs font-medium text-slate-800">
                {killSwitch.senderName ?? "Missing sender name"}
              </div>
              <p className="text-muted-foreground mt-1 break-all font-mono text-xs">
                {killSwitch.senderAddress ?? "Missing sender address"}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-lg border bg-slate-50 px-4 py-3 text-xs text-slate-700">
            <span>
              <strong>Canary slice:</strong>{" "}
              {killSwitch.canaryPercent !== null &&
              killSwitch.canaryMin !== null &&
              killSwitch.canaryMax !== null &&
              killSwitch.canaryWaitMinutes !== null
                ? `${killSwitch.canaryPercent}% (${killSwitch.canaryMin}–${killSwitch.canaryMax}), ${killSwitch.canaryWaitMinutes} min wait`
                : "—"}
            </span>
            <span>
              <strong>Auto-pause:</strong>{" "}
              {killSwitch.bouncePausePct !== null &&
              killSwitch.complaintPausePct !== null
                ? `>${killSwitch.bouncePausePct}% bounce or >=${killSwitch.complaintPausePct}% complaint`
                : "—"}
            </span>
            <span>
              <strong>Auto-stop:</strong>{" "}
              {killSwitch.complaintStopPct !== null
                ? `>=${killSwitch.complaintStopPct}% complaint`
                : "—"}
            </span>
            <span className="text-muted-foreground ml-auto">
              Read-only view — controls cannot be toggled here.
            </span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Issues</CardTitle>
          <CardDescription>
            Recent newsletter issues ordered by scheduled or created date.
            Select any issue to inspect its gate results, items, and dry-run
            render preview.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {issues.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-lg border border-dashed bg-slate-50/70 px-6 py-12 text-center">
              <div className="flex size-12 items-center justify-center rounded-full border bg-white text-slate-500">
                <Inbox className="size-6" aria-hidden="true" />
              </div>
              <h2 className="mt-4 text-base font-semibold text-slate-900">
                No newsletter issues yet
              </h2>
              <p className="text-muted-foreground mt-1 max-w-md text-sm">
                Once the weekly digest job runs, each dry run, held issue, or
                sent issue will appear here with its gate outcomes and recipient
                counts.
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-3 md:hidden">
                {issues.map(issue => {
                  const isSelected = selectedIssue?.id === issue.id
                  const recipients = formatRecipientHeadline(issue)
                  return (
                    <div
                      key={issue.id}
                      className={cn(
                        "min-w-0 rounded-lg border bg-white p-4 transition-colors",
                        isSelected && "border-slate-900 ring-1 ring-slate-900"
                      )}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="break-all font-mono text-sm font-semibold text-slate-900">
                            {issue.issueKey}
                          </div>
                          <div className="mt-1 flex flex-wrap gap-1.5">
                            <StatusChip
                              label={ISSUE_KIND_LABELS[issue.kind]}
                              className="border-slate-200 bg-slate-50 text-slate-700"
                            />
                            <IssueStatusChip status={issue.status} />
                          </div>
                        </div>
                        <Link
                          href={buildIssueHref(issue.id)}
                          aria-current={isSelected ? "page" : undefined}
                          className={cn(
                            "inline-flex min-h-11 items-center rounded-md border px-3 text-xs font-semibold",
                            isSelected
                              ? "border-slate-900 bg-slate-900 text-white"
                              : "border-slate-300 bg-white text-slate-800 hover:bg-slate-50"
                          )}
                        >
                          {isSelected ? "Viewing" : "Inspect"}
                        </Link>
                      </div>

                      <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
                        <div className="min-w-0">
                          <dt className="text-muted-foreground">Scheduled</dt>
                          <dd className="mt-0.5 font-medium text-slate-800">
                            {formatAdminDateTime(issue.scheduledFor)}
                          </dd>
                        </div>
                        <div className="min-w-0">
                          <dt className="text-muted-foreground">Sent</dt>
                          <dd className="mt-0.5 font-medium text-slate-800">
                            {formatAdminDateTime(issue.sentAt)}
                          </dd>
                        </div>
                        <div className="min-w-0">
                          <dt className="text-muted-foreground">Recipients</dt>
                          <dd className="mt-0.5 font-medium text-slate-800">
                            {recipients.primary}
                          </dd>
                        </div>
                        <div className="min-w-0">
                          <dt className="text-muted-foreground">Gates</dt>
                          <dd className="mt-0.5 font-medium text-slate-800">
                            {issue.gateResults.length > 0
                              ? `${issue.gatePassCount}/${issue.gateResults.length} passed`
                              : "No runs"}
                          </dd>
                        </div>
                      </dl>

                      {issue.holdReason ? (
                        <div className="mt-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-900">
                          <strong>Hold reason:</strong> {issue.holdReason}
                        </div>
                      ) : null}
                    </div>
                  )
                })}
              </div>

              <div
                className="hidden overflow-x-auto rounded-md border md:block"
                role="region"
                aria-label="Newsletter issues table"
              >
                <table className="w-full text-sm">
                  <caption className="sr-only">
                    Newsletter issues overview
                  </caption>
                  <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
                    <tr>
                      <th scope="col" className="p-3">
                        Issue
                      </th>
                      <th scope="col" className="p-3">
                        Kind
                      </th>
                      <th scope="col" className="p-3">
                        Status
                      </th>
                      <th scope="col" className="p-3">
                        Scheduled
                      </th>
                      <th scope="col" className="p-3">
                        Sent
                      </th>
                      <th scope="col" className="p-3">
                        Recipients
                      </th>
                      <th scope="col" className="p-3">
                        Gates
                      </th>
                      <th scope="col" className="p-3 text-right">
                        Detail
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y bg-white">
                    {issues.map(issue => {
                      const isSelected = selectedIssue?.id === issue.id
                      const recipients = formatRecipientHeadline(issue)
                      return (
                        <tr
                          key={issue.id}
                          className={cn(
                            "align-top transition-colors",
                            isSelected ? "bg-slate-50" : "hover:bg-slate-50/60"
                          )}
                        >
                          <td className="p-3">
                            <div className="font-mono text-sm font-semibold text-slate-900">
                              {issue.issueKey}
                            </div>
                            <div className="text-muted-foreground mt-0.5 text-xs">
                              {issue.itemCount} item
                              {issue.itemCount === 1 ? "" : "s"}
                            </div>
                            {issue.holdReason ? (
                              <div className="mt-1.5 max-w-xs break-words rounded border border-red-200 bg-red-50 px-2 py-1 text-xs text-red-900">
                                {issue.holdReason}
                              </div>
                            ) : null}
                          </td>
                          <td className="p-3">
                            <StatusChip
                              label={ISSUE_KIND_LABELS[issue.kind]}
                              className="border-slate-200 bg-slate-50 text-slate-700"
                            />
                          </td>
                          <td className="p-3">
                            <IssueStatusChip status={issue.status} />
                          </td>
                          <td className="whitespace-nowrap p-3 text-xs text-slate-700">
                            {formatAdminDateTime(issue.scheduledFor)}
                          </td>
                          <td className="whitespace-nowrap p-3 text-xs text-slate-700">
                            {formatAdminDateTime(issue.sentAt)}
                          </td>
                          <td className="p-3 text-xs">
                            <div className="font-medium text-slate-900">
                              {recipients.primary}
                            </div>
                            <div className="text-muted-foreground mt-0.5">
                              {recipients.secondary}
                            </div>
                          </td>
                          <td className="p-3">
                            {issue.gateResults.length > 0 ? (
                              <StatusChip
                                label={
                                  issue.gateFailCount === 0
                                    ? `${issue.gatePassCount}/${issue.gateResults.length} passed`
                                    : `${issue.gateFailCount} failed · ${issue.gatePassCount} passed`
                                }
                                className={
                                  issue.gateFailCount === 0
                                    ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                                    : "border-red-200 bg-red-50 text-red-900"
                                }
                              />
                            ) : (
                              <span className="text-muted-foreground text-xs">
                                No gate runs
                              </span>
                            )}
                          </td>
                          <td className="p-3 text-right">
                            <Link
                              href={buildIssueHref(issue.id)}
                              aria-current={isSelected ? "page" : undefined}
                              className={cn(
                                "inline-flex min-h-9 items-center rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors",
                                isSelected
                                  ? "border-slate-900 bg-slate-900 text-white"
                                  : "border-slate-300 bg-white text-slate-800 hover:bg-slate-100"
                              )}
                            >
                              {isSelected ? "Viewing" : "Inspect"}
                            </Link>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {selectedIssue ? (
        <Card id="issue-detail">
          <CardHeader className="space-y-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="break-all text-xl font-bold tracking-tight text-slate-900">
                    Issue detail: {selectedIssue.issueKey}
                  </h2>
                  <StatusChip
                    label={ISSUE_KIND_LABELS[selectedIssue.kind]}
                    className="border-slate-200 bg-slate-50 text-slate-700"
                  />
                  <IssueStatusChip status={selectedIssue.status} />
                </div>
                <p className="text-muted-foreground text-sm">
                  Scheduled: {formatAdminDateTime(selectedIssue.scheduledFor)} ·
                  Sent: {formatAdminDateTime(selectedIssue.sentAt)}
                  {selectedIssue.resumeAfter
                    ? ` · Canary resumes after: ${formatAdminDateTime(selectedIssue.resumeAfter)}`
                    : ""}
                </p>
              </div>
            </div>

            {selectedIssue.heldReasons.length > 0 ? (
              <div
                role="status"
                className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-950"
              >
                <div className="flex items-center gap-2 font-semibold">
                  <FileWarning
                    className="size-4 shrink-0 text-red-700"
                    aria-hidden="true"
                  />
                  <span>
                    {selectedIssue.status === "paused"
                      ? "Pause reasons"
                      : selectedIssue.status === "aborted"
                        ? "Abort reasons"
                        : "Held reasons"}
                  </span>
                </div>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-red-900">
                  {selectedIssue.heldReasons.map(reason => (
                    <li key={reason} className="break-words">
                      {reason}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-lg border bg-slate-50 p-3">
                <div className="text-muted-foreground text-xs">Sent rows</div>
                <div className="mt-1 text-lg font-bold text-slate-900">
                  {selectedIssue.sendCounts.countedSent.toLocaleString("en-US")}
                </div>
                <div className="text-muted-foreground text-xs">
                  {selectedIssue.sendCounts.total.toLocaleString("en-US")} total
                  logged
                </div>
              </div>
              <div className="rounded-lg border bg-slate-50 p-3">
                <div className="text-muted-foreground text-xs">
                  Canary / Main
                </div>
                <div className="mt-1 text-lg font-bold text-slate-900">
                  {selectedIssue.sendCounts.canaryTotal.toLocaleString("en-US")}{" "}
                  / {selectedIssue.sendCounts.mainTotal.toLocaleString("en-US")}
                </div>
                <div className="text-muted-foreground text-xs">
                  Slice allocation
                </div>
              </div>
              <div className="rounded-lg border bg-slate-50 p-3">
                <div className="text-muted-foreground text-xs">
                  Bounces / Complaints
                </div>
                <div className="mt-1 text-lg font-bold text-slate-900">
                  {selectedIssue.sendCounts.bounced.toLocaleString("en-US")} /{" "}
                  {selectedIssue.sendCounts.complained.toLocaleString("en-US")}
                </div>
                <div className="text-muted-foreground text-xs">
                  {selectedIssue.sendCounts.failed} failed ·{" "}
                  {selectedIssue.sendCounts.suppressed} suppressed
                </div>
              </div>
              <div className="rounded-lg border bg-slate-50 p-3">
                <div className="text-muted-foreground text-xs">
                  Gate outcomes
                </div>
                <div className="mt-1 text-lg font-bold text-slate-900">
                  {selectedIssue.gatePassCount}/
                  {selectedIssue.gateResults.length} passed
                </div>
                <div className="text-muted-foreground text-xs">
                  {selectedIssue.gateFailCount} failed (
                  {selectedIssue.totalGateRuns} total runs)
                </div>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-8">
            <section className="space-y-3" aria-label="Gate results">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-semibold text-slate-900">
                  Gate results
                </h3>
                {selectedIssue.gateResults.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    <StatusChip
                      label={`${selectedIssue.gatePassCount} passed`}
                      className="border-emerald-200 bg-emerald-50 text-emerald-900"
                    />
                    {selectedIssue.gateFailCount > 0 ? (
                      <StatusChip
                        label={`${selectedIssue.gateFailCount} failed`}
                        className="border-red-200 bg-red-50 text-red-900"
                      />
                    ) : null}
                  </div>
                ) : null}
              </div>

              {selectedIssue.gateResults.length === 0 ? (
                <div className="text-muted-foreground rounded-lg border border-dashed bg-slate-50/70 p-6 text-center text-sm">
                  No gate results recorded for this issue yet.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {selectedIssue.gateResults.map(gate => (
                    <div
                      key={gate.id}
                      className={cn(
                        "min-w-0 rounded-lg border p-3.5",
                        gate.passed
                          ? "border-slate-200 bg-white"
                          : "border-red-200 bg-red-50/40"
                      )}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            {gate.passed ? (
                              <CheckCircle2
                                className="size-4 shrink-0 text-emerald-600"
                                aria-hidden="true"
                              />
                            ) : (
                              <XCircle
                                className="size-4 shrink-0 text-red-600"
                                aria-hidden="true"
                              />
                            )}
                            <span className="text-sm font-semibold text-slate-900">
                              {gate.gateLabel}
                            </span>
                            <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-600">
                              {gate.gate}
                            </code>
                            {gate.itemHeadline ? (
                              <Badge
                                variant="outline"
                                className="max-w-full truncate border-slate-200 bg-slate-50 text-xs font-normal text-slate-700"
                              >
                                Item: {gate.itemHeadline}
                              </Badge>
                            ) : (
                              <Badge
                                variant="outline"
                                className="border-slate-200 bg-slate-50 text-xs font-normal text-slate-600"
                              >
                                Issue-wide
                              </Badge>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <StatusChip
                            label={gate.passed ? "Pass" : "Fail"}
                            className={
                              gate.passed
                                ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                                : "border-red-200 bg-red-50 text-red-900"
                            }
                          />
                          {gate.runAt ? (
                            <span className="text-muted-foreground text-xs">
                              {formatAdminDateTime(gate.runAt)}
                            </span>
                          ) : null}
                          {gate.priorRunCount > 0 ? (
                            <span className="text-muted-foreground text-xs">
                              (+{gate.priorRunCount} earlier run
                              {gate.priorRunCount === 1 ? "" : "s"})
                            </span>
                          ) : null}
                        </div>
                      </div>

                      {gate.detailLines.length > 0 ? (
                        <ul className="mt-2 list-disc space-y-1 pl-6 text-xs text-slate-700">
                          {gate.detailLines.map((line, index) => (
                            <li
                              key={`${gate.id}-line-${index}`}
                              className="break-words"
                            >
                              {line}
                            </li>
                          ))}
                        </ul>
                      ) : null}

                      {Object.keys(gate.detail).length > 0 ? (
                        <details className="mt-2">
                          <summary className="text-muted-foreground cursor-pointer text-xs font-medium hover:text-slate-900">
                            Raw gate detail JSON
                          </summary>
                          <pre className="mt-2 max-h-60 overflow-auto whitespace-pre-wrap break-all rounded-md border bg-slate-50 p-2.5 font-mono text-xs text-slate-700">
                            {JSON.stringify(gate.detail, null, 2)}
                          </pre>
                        </details>
                      ) : null}
                    </div>
                  ))}
                </div>
              )}
            </section>

            <Separator />

            <section className="space-y-3" aria-label="Items included">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-semibold text-slate-900">
                  Items included ({selectedIssue.items.length})
                </h3>
              </div>

              {selectedIssue.items.length === 0 ? (
                <div className="text-muted-foreground rounded-lg border border-dashed bg-slate-50/70 p-6 text-center text-sm">
                  No items are linked to this issue.
                </div>
              ) : (
                <div className="space-y-3">
                  {selectedIssue.items.map(item => (
                    <article
                      key={item.id}
                      className="min-w-0 rounded-lg border bg-white p-4"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-700">
                          #{item.position}
                        </span>
                        <StatusChip
                          label={item.changeTypeLabel}
                          className="border-slate-200 bg-slate-50 text-slate-800"
                        />
                        {item.seriesLabel ? (
                          <StatusChip
                            label={item.seriesLabel}
                            className="border-slate-200 bg-white text-slate-700"
                          />
                        ) : null}
                        {item.circuitLabel ? (
                          <StatusChip
                            label={item.circuitLabel}
                            className="border-slate-200 bg-white text-slate-700"
                          />
                        ) : null}
                        <StatusChip
                          label={`Confidence: ${item.confidence}`}
                          className={CONFIDENCE_STYLES[item.confidence]}
                        />
                        <StatusChip
                          label={item.status.replaceAll("_", " ")}
                          className={ITEM_STATUS_STYLES[item.status]}
                        />
                      </div>

                      <h4 className="mt-2 break-words text-sm font-semibold text-slate-900">
                        {item.headline}
                      </h4>

                      {item.body ? (
                        <p className="mt-1 break-words text-sm text-slate-700">
                          {item.body}
                        </p>
                      ) : null}

                      {item.holdReason ? (
                        <div className="mt-2 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-900">
                          <strong>Item hold reason:</strong> {item.holdReason}
                        </div>
                      ) : null}

                      <dl className="mt-3 grid grid-cols-1 gap-2 border-t pt-3 text-xs sm:grid-cols-2 lg:grid-cols-4">
                        <div className="min-w-0">
                          <dt className="text-muted-foreground">Site page</dt>
                          <dd className="mt-0.5 break-all">
                            {item.pagePath ? (
                              <Link
                                href={item.pagePath}
                                className="font-mono text-slate-800 underline underline-offset-2 hover:text-slate-950"
                              >
                                {item.pagePath}
                              </Link>
                            ) : (
                              "—"
                            )}
                          </dd>
                        </div>

                        <div className="min-w-0">
                          <dt className="text-muted-foreground">
                            Official source
                          </dt>
                          <dd className="mt-0.5 break-all">
                            {item.officialSourceUrl ? (
                              <a
                                href={item.officialSourceUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-slate-800 underline underline-offset-2 hover:text-slate-950"
                              >
                                <span className="break-all">
                                  {item.officialSourceUrl}
                                </span>
                                <ExternalLink
                                  className="size-3 shrink-0"
                                  aria-hidden="true"
                                />
                              </a>
                            ) : (
                              "—"
                            )}
                          </dd>
                        </div>

                        <div className="min-w-0">
                          <dt className="text-muted-foreground">
                            Source checked
                          </dt>
                          <dd className="mt-0.5 text-slate-800">
                            {formatAdminDateTime(item.sourceCheckedAt)}
                          </dd>
                        </div>

                        <div className="min-w-0">
                          <dt className="text-muted-foreground">
                            Structured claim
                          </dt>
                          <dd className="mt-0.5 break-words font-mono text-slate-800">
                            {item.factSummary ?? "—"}
                          </dd>
                        </div>
                      </dl>

                      {item.secondarySourceUrl ? (
                        <div className="mt-2 text-xs text-slate-700">
                          <span className="text-muted-foreground">
                            Secondary source:{" "}
                          </span>
                          <a
                            href={item.secondarySourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="break-all underline underline-offset-2 hover:text-slate-950"
                          >
                            {item.secondarySourceUrl}
                          </a>
                        </div>
                      ) : null}
                    </article>
                  ))}
                </div>
              )}
            </section>

            <Separator />

            <section className="space-y-3" aria-label="Dry-run render preview">
              <h3 className="text-base font-semibold text-slate-900">
                Dry-run render preview
              </h3>

              {selectedIssue.dryRunReport ? (
                <DryRunPreview report={selectedIssue.dryRunReport} />
              ) : (
                <div className="text-muted-foreground rounded-lg border border-dashed bg-slate-50/70 p-6 text-center text-sm">
                  No stored dry-run render preview for this issue.
                </div>
              )}
            </section>
          </CardContent>
        </Card>
      ) : null}
    </div>
  )
}
