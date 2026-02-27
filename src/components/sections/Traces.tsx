import React from 'react';
import { Card, Tag, Flow, FlowItem, FlowArrow, Details, Trace, Step, Table, Th, Td, Tr, Pre, Code, H1, H2, H3 } from '../ui';
import { Mermaid } from '../Mermaid';
import { charts } from '../../charts';

export function Traces() {
  return (
    <div className="space-y-6">
      <H1>Trace #1 — Cold Start (no session)</H1>
      <Mermaid chart={charts.coldStart} label="Cold start with no Firebase session — ends at LoginScreen" />

      <Trace>
        <Step num={1} file="lib/main.dart · main()"><strong className="text-zinc-200">runZonedGuarded</strong> wraps entire boot. Any uncaught zone error → <Code>debugPrint</Code>. No crash reporter wired.</Step>
        <Step num={2} file="lib/main.dart · lines ~22-30"><strong className="text-zinc-200">WidgetsFlutterBinding.ensureInitialized()</strong> before any async work. Both <Code>FlutterError.onError</Code> and <Code>PlatformDispatcher.instance.onError</Code> funnel into the zone.</Step>
        <Step num={3} file="lib/main.dart · _initializeFirebase()"><strong className="text-zinc-200">_initializeFirebase()</strong> tries <Code>DefaultFirebaseOptions.currentPlatform</Code>; catches <Code>UnsupportedError</Code> for platforms without generated options (e.g. desktop).</Step>
        <Step num={4} file="lib/core/di/injection.dart"><strong className="text-zinc-200">configureDependencies()</strong> — all <Code>get_it</Code> registrations. <Code>FirebaseFirestore</Code> gets <Code>persistenceEnabled=true</Code> + <Code>cacheSizeBytes=UNLIMITED</Code> here, before any repo touches it.</Step>
        <Step num={5} file="lib/church_app.dart · MultiBlocProvider"><strong className="text-zinc-200">runApp(ChurchApp())</strong> — <Code>AuthBloc</Code> is created with a <Code>..add(AuthEventCheckStatus())</Code> cascade, so the check fires before the first frame renders.</Step>
        <Step num={6} file="auth_bloc.dart · _onCheckStatus()"><strong className="text-zinc-200">_onCheckStatus</strong>: emits <Code>AuthLoading</Code>, calls <Code>authStateChanges.first</Code> with 2s timeout. If timeout, <Code>initialUser</Code> is null but we still check <Code>_provider.currentUser</Code> for a persisted session.</Step>
        <Step num={7} file="lib/role_user_route.dart · BlocBuilder default">No session → emits <Code>AuthUnauthenticated</Code>. <Code>RoleUserRoute</Code> falls through all if-blocks to the final <Code>return const LoginScreen()</Code>.</Step>
      </Trace>

      <Details summary="Startup failure path (_StartupFailureApp)">
        <p>If any step in the try-block throws (Firebase init failure, DI error), catch calls <Code>runApp(_StartupFailureApp(error: error))</Code> — a standalone <Code>MaterialApp</Code> with an Arabic-language error message and no Firebase or DI dependencies. No navigation, no theme dependency.</p>
      </Details>

      <H1>Trace #2 — Authenticated User Start</H1>
      <p className="mb-3">App opens with a valid Firebase session in the OS keychain. Two Firestore reads occur for the user document.</p>
      <Mermaid chart={charts.authStart} label="Authenticated start — two Firestore reads to ensure fresh role/team data" />

      <Table>
        <thead>
          <tr><Th>UserRole</Th><Th>homeDestination</Th><Th>Home Screen</Th></tr>
        </thead>
        <tbody>
          <Tr><Td><Code>admin</Code></Td><Td><Code>AppHomeDestination.admin</Code></Td><Td><Code>AdminDashboardScreen()</Code></Td></Tr>
          <Tr><Td><Code>servant</Code></Td><Td><Code>AppHomeDestination.servant</Code></Td><Td><Code>ServantDashboardScreen(user: user)</Code></Td></Tr>
          <Tr><Td><Code>student</Code></Td><Td><Code>AppHomeDestination.student</Code></Td><Td><Code>StudentProfileScreen(user: user)</Code></Td></Tr>
        </tbody>
      </Table>

      <H1>Trace #3 — Load Students List (Feature Flow)</H1>
      <p className="mb-3">A <strong className="text-zinc-200">Servant</strong> assigned to 2 teams navigates to <Code>StudentManagementScreen</Code>. This triggers the most complex data path in the codebase.</p>
      <Mermaid chart={charts.loadStudents} label="Student list — role-scoped real-time Firestore stream with in-memory filtering" />

      <Trace>
        <Step num={1} file="student_management_screen.dart"><strong className="text-zinc-200">UI dispatches <Code>StudentsLoadRequested</Code></strong> with <Code>actor</Code> (current <Code>AuthUser</Code>) and optional <Code>teamId</Code>.</Step>
        <Step num={2} file="student_data_bloc.dart · _cancelStudentsSubscription()"><strong className="text-zinc-200">BLoC cancels existing subscription</strong> before starting a new one — prevents duplicate listeners on re-navigation.</Step>
        <Step num={3} file="auth_user_permissions.dart · studentAccessScope"><strong className="text-zinc-200">Use case reads scope</strong> — <Code>actor.studentAccessScope</Code> is a pure sync computed property, no I/O.</Step>
        <Step num={4} file="student_data_repository.dart · watchStudentsByClasses()"><strong className="text-zinc-200">Stream selection</strong>: for multi-team servants, <Code>watchStudentsByClasses</Code> chunks IDs into groups of 10 (Firestore <Code>whereIn</Code> limit) and merges with <Code>Rx.combineLatestList</Code>. Each chunk is a separate live Firestore listener.</Step>
        <Step num={5} file="get_students_stream_usecase.dart · call() return">Stream wrapped with <strong className="text-zinc-200"><Code>.shareReplay(maxSize:1)</Code></strong> — multiple BLoC listeners (if any) share one active Firestore subscription.</Step>
        <Step num={6} file="student_data_bloc.dart · _onStreamUpdated()">Each Firestore snapshot fires an internal <strong className="text-zinc-200"><Code>_StudentsStreamUpdated</Code></strong> event. BLoC filters to <Code>role == student</Code> (servants can appear in the stream since they're stored in Users and might have classId), sorts by name, applies search query.</Step>
        <Step num={7} file="student_data_state.dart · StudentDataLoaded">Emits <Code>StudentDataLoaded(students, filterGroupId, filterTeamId, query)</Code> — UI <Code>BlocBuilder</Code> rebuilds list.</Step>
      </Trace>
    </div>
  );
}
