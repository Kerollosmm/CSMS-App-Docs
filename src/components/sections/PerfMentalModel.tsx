import React from 'react';
import { Card, Tag, Flow, FlowItem, FlowArrow, Details, Trace, Step, Table, Th, Td, Tr, Pre, Code, H1, H2, H3 } from '../ui';

export function Perf() {
  return (
    <div className="space-y-6">
      <H1>Performance &amp; Lifecycle Hotspots</H1>

      <H2>Stream Lifecycle Table</H2>
      <Table>
        <thead>
          <tr><Th>Subscription</Th><Th>Owner</Th><Th>Created</Th><Th>Cancelled</Th></tr>
        </thead>
        <tbody>
          <Tr><Td><Code>_studentsSubscription</Code></Td><Td><Code>StudentDataBloc</Code></Td><Td><Code>StudentsLoadRequested</Code> / <Code>StudentsRefreshRequested</Code></Td><Td>Next load, <Code>StudentsListeningStopped</Code>, <Code>close()</Code></Td></Tr>
          <Tr><Td><Code>authStateChanges.first</Code></Td><Td><Code>AuthBloc</Code></Td><Td><Code>AuthEventCheckStatus</Code></Td><Td>Auto — one-shot future, 2s timeout</Td></Tr>
          <Tr><Td>Team watch stream</Td><Td><Code>TeamCubit</Code></Td><Td>Team screen open</Td><Td>Cubit <Code>close()</Code></Td></Tr>
        </tbody>
      </Table>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-4">
        <Card variant="orange">
          <h4 className="text-zinc-200 font-semibold mb-2">⚠ watchAllStudents limit 200</h4>
          <p> <Code>StudentDataRepository.watchAllStudents()</Code> has <Code>.limit(200)</Code> hard cap. Admins managing churches with &gt;200 students will silently see a truncated list ordered by name. No pagination exists in the stream path.</p>
        </Card>
        <Card variant="orange">
          <h4 className="text-zinc-200 font-semibold mb-2">⚠ N Firestore listeners for N/10 team chunks</h4>
          <p>A servant with 25 teams creates 3 concurrent Firestore <Code>whereIn</Code> snapshot listeners. <Code>Rx.combineLatestList</Code> re-emits the full merged result on any single-chunk update. With <Code>shareReplay(maxSize:1)</Code>, at least multiple Dart listeners share one physical Firestore subscription.</p>
        </Card>
        <Card variant="orange">
          <h4 className="text-zinc-200 font-semibold mb-2">⚠ App-wide singleton BLoCs</h4>
          <p>All BLoCs live at the <Code>ChurchApp</Code> root for the full session. Student stream stays open unless <Code>StudentsListeningStopped</Code> is dispatched. If a servant navigates away from the student list without dispatching that event, the Firestore listener stays active.</p>
        </Card>
        <Card variant="green">
          <h4 className="text-zinc-200 font-semibold mb-2">✓ shareReplay on student stream</h4>
          <p> <Code>GetStudentsStreamUseCase</Code> wraps the returned stream with <Code>.shareReplay(maxSize:1)</Code>. Multiple listeners reuse one Firestore subscription.</p>
        </Card>
        <Card variant="green">
          <h4 className="text-zinc-200 font-semibold mb-2">✓ In-memory search — no re-query</h4>
          <p> <Code>StudentsSearchRequested</Code> filters <Code>_allStudents</Code> entirely in-memory. No Firestore re-query per keystroke.</p>
        </Card>
        <Card variant="green">
          <h4 className="text-zinc-200 font-semibold mb-2">✓ O(1) student lookup map</h4>
          <p> <Code>_studentsByDocId: Map&lt;String,StudentModel&gt;</Code> is rebuilt on each snapshot. CRUD operations check this before issuing a Firestore <Code>getStudentById()</Code> read.</p>
        </Card>
      </div>
    </div>
  );
}

export function MentalModel() {
  return (
    <div className="space-y-6 mt-16">
      <H1>Quick Mental Model</H1>
      <Card variant="accent">
        <ul className="list-none p-0 flex flex-col gap-3 text-zinc-300">
          <li>🚀 <strong className="text-zinc-200">Bootstrap order:</strong> <Code>runZonedGuarded</Code> → Firebase init → <Code>get_it</Code> DI (manual) → <Code>runApp</Code> → <Code>AuthEventCheckStatus</Code> fires before the first frame via <Code>..add()</Code> cascade.</li>
          <li>🔐 <strong className="text-zinc-200">AuthBloc is the single auth source of truth.</strong> <Code>RoleUserRoute</Code> is a pure selector: it switches on <Code>AuthState</Code> and renders the correct screen. No auth logic lives in screens.</li>
          <li>📜 <strong className="text-zinc-200">Navigator 1.0 with typed args.</strong> All pushes use string constants + typed argument wrappers. No URL-based deep-linking or declarative router. GoRouter migration required if deep links are needed.</li>
          <li>🏗️ <strong className="text-zinc-200">DI is explicit, manual get_it.</strong> No annotation scanning. Adding a singleton = editing <Code>injection.dart</Code>. Easy to trace, easy to forget.</li>
          <li>👮 <strong className="text-zinc-200">RBAC is client-side only.</strong> <Code>AuthUserPermissions</Code> extension + <Code>PermissionGate</Code> widget. Verify Firestore Security Rules enforce the same boundaries server-side — they're not visible in this codebase.</li>
          <li>💧 <strong className="text-zinc-200">Data is stream-first.</strong> Student lists are live Firestore snapshots. CRUD writes are immediate; the stream auto-reflects changes. No manual list refresh required.</li>
          <li>📦 <strong className="text-zinc-200">Three Firestore collections: <Code>Users</Code>, <Code>Students</Code>, <Code>Classes</Code>.</strong> Servants are a filtered view of <Code>Users where role=servant</Code> — not a separate collection. Teams are <Code>Classes</Code>.</li>
          <li>🧩 <strong className="text-zinc-200">Role promotion uses a Firestore batch.</strong> Changing a student to servant atomically updates both <Code>Students/{"{id}"}</Code> and <Code>Users/{"{uid}"}</Code>. Blocked if the student has no <Code>uid</Code> link.</li>
          <li>⚡ <strong className="text-zinc-200">Offline-first by default.</strong> Firestore SDK persistence + unlimited cache for all collections. Repos implement explicit cache-first reads. Auth provider has an additional in-memory <Code>Map&lt;String,AuthUser&gt;</Code> cache.</li>
          <li>⚠️ <strong className="text-zinc-200">No production observability.</strong> All logging is <Code>debugPrint</Code> — invisible in release. No Crashlytics / Sentry wiring. Error surfaces to users as BLoC state strings only.</li>
        </ul>
      </Card>

      <div className="mt-12 pt-4 border-t border-zinc-800/50 text-zinc-500 text-xs">
        Generated by Claude (Anthropic) · Analysed from <Code>lib.zip</Code> · February 2026<br/>
        Files analysed: <Code>main.dart</Code> · <Code>church_app.dart</Code> · <Code>role_user_route.dart</Code> · <Code>core/di/injection.dart</Code> · <Code>core/routing/app_router.dart</Code> · <Code>core/utils/auth_user_permissions.dart</Code> · <Code>features/auth/**</Code> · <Code>features/student/**</Code> · <Code>features/servant/data/repo/servant_data_repository.dart</Code> · <Code>features/team/data/repos/team_repository.dart</Code> · <Code>core/constants/*</Code>
      </div>
    </div>
  );
}
