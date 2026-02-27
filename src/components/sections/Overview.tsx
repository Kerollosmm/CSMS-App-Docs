import React from 'react';
import { Card, Tag, Flow, FlowItem, FlowArrow, Details, Trace, Step, Table, Th, Td, Tr, Pre, Code, H1, H2, H3 } from '../ui';
import { Mermaid } from '../Mermaid';
import { charts } from '../../charts';

export function Overview() {
  return (
    <div className="space-y-6">
      <H1>Church Management System</H1>
      <p className="text-zinc-400 text-lg mb-8">Flutter · Firebase Auth · Cloud Firestore · flutter_bloc · get_it · freezed</p>
      
      <Card variant="accent">
        <p className="mb-3">A role-driven church management app targeting three user classes: <strong className="text-zinc-200">Admin</strong>, <strong className="text-zinc-200">Servant</strong>, and <strong className="text-zinc-200">Student</strong>. The app bootstraps inside a <Code>runZonedGuarded</Code> error boundary, initialises Firebase, wires all services via <Code>get_it</Code> (manual registration — no injectable code-gen), then hands control to a single root widget — <Code>ChurchApp</Code> — that owns the full BLoC tree for the session lifetime.</p>
        <p className="mb-3">Navigation is <strong className="text-zinc-200">Navigator 1.0</strong> (imperative, <Code>onGenerateRoute</Code> switch-case) with a <Code>PermissionGate</Code> widget enforcing RBAC at the route level. All state management uses <strong className="text-zinc-200">flutter_bloc</strong>: one <Code>AuthBloc</Code> for session state; feature-specific <Code>Cubit</Code>/<Code>Bloc</Code> instances for students, servants, and teams.</p>
        <p>All persistence is <strong className="text-zinc-200">Firestore</strong> (no REST or Cloud Functions found). Offline persistence is globally enabled with unlimited cache. Models use <strong className="text-zinc-200">freezed + json_serializable</strong>. Role-scoped data access is resolved at the UseCase layer via <Code>StudentAccessScope</Code>, which selects different Firestore stream queries depending on whether the actor is Admin, a team-assigned Servant, or an unscoped Student.</p>
      </Card>
    </div>
  );
}

export function Architecture() {
  return (
    <div className="space-y-6">
      <H1>Architecture Map</H1>
      <Mermaid chart={charts.archMap} label="Component diagram — all arrows are direct Dart dependencies" />

      <H2>Folder Structure</H2>
      <Pre>
{`lib/
├── main.dart                           # Entry point — runZonedGuarded, Firebase init, DI, runApp
├── church_app.dart                     # Root widget — MultiRepositoryProvider + MultiBlocProvider
├── role_user_route.dart                # Auth gate + role dispatcher (BlocBuilder on AuthBloc)
├── firebase_options.dart               # Generated Firebase config per-platform
├── core/
│   ├── constants/
│   │   ├── enums.dart                  # UserRole, AttendanceStatus, Group, EducationStage
│   │   ├── firestore_collections.dart  # 'Users', 'Students', 'Classes'
│   │   └── routes.dart                 # Route name string constants
│   ├── di/
│   │   └── injection.dart              # configureDependencies() — manual get_it registrations
│   ├── routing/
│   │   ├── app_router.dart             # onGenerateRoute switch-case, PermissionGate wrapping
│   │   └── route_args.dart             # Typed argument value objects
│   ├── utils/
│   │   ├── auth_user_permissions.dart  # RBAC extension on AuthUser + StudentAccessScope
│   │   ├── exception_matchers.dart     # String-based Firestore exception classifiers
│   │   └── json_converters.dart        # FirestoreTimestampConverter for freezed
│   └── widgets/
│       └── permission_gate.dart        # Route-level RBAC enforcer widget
└── features/
    ├── auth/                           # Full Firebase Auth flow + AuthUser model
    ├── student/                        # Student CRUD, real-time streams, RBAC-scoped data
    ├── servant/                        # Servant management (Users where role=servant)
    ├── team/                           # Team/class management (Firestore: Classes)
    ├── admin/                          # AdminTeamService + AdminDashboardScreen
    └── devtools/                       # Debug screen (admin-only)`}
      </Pre>

      <H2>Layer Quick Reference</H2>
      <Table>
        <thead>
          <tr><Th>Layer</Th><Th>Responsibility</Th><Th>Key Types</Th></tr>
        </thead>
        <tbody>
          <Tr><Td><Tag color="purple">Presentation</Tag></Td><Td>Screens, widgets, route transitions</Td><Td><Code>*Screen</Code>, <Code>PermissionGate</Code>, <Code>RoleUserRoute</Code></Td></Tr>
          <Tr><Td><Tag color="blue">BLoC</Tag></Td><Td>UI state, event→state transformations</Td><Td><Code>AuthBloc</Code>, <Code>StudentDataBloc</Code>, <Code>*Cubit</Code></Td></Tr>
          <Tr><Td><Tag color="green">Domain</Tag></Td><Td>Business rules, RBAC, use case orchestration</Td><Td><Code>GetStudentsStreamUseCase</Code>, <Code>StudentAccessScope</Code></Td></Tr>
          <Tr><Td><Tag color="orange">Data</Tag></Td><Td>Firestore queries, Auth calls, cache strategy</Td><Td><Code>StudentDataRepository</Code>, <Code>FirebaseAuthProvider</Code></Td></Tr>
          <Tr><Td><Tag color="red">Infra</Tag></Td><Td>Firebase SDK, offline config, DI container</Td><Td><Code>FirebaseFirestore</Code> (unlimited cache), <Code>GetIt</Code></Td></Tr>
        </tbody>
      </Table>
    </div>
  );
}
