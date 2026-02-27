import React from 'react';
import { Card, Tag, Flow, FlowItem, FlowArrow, Details, Trace, Step, Table, Th, Td, Tr, Pre, Code, H1, H2, H3 } from '../ui';
import { Mermaid } from '../Mermaid';
import { charts } from '../../charts';

export function Bootstrap() {
  return (
    <div className="space-y-6">
      <H1>Bootstrap &amp; Dependency Injection</H1>

      <H2>configureDependencies() — lib/core/di/injection.dart</H2>
      <p className="mb-3">Manual <Code>get_it</Code> registrations, no <Code>injectable</Code> annotation scanning. Called synchronously after Firebase init and before <Code>runApp</Code>.</p>

      <Table>
        <thead>
          <tr><Th>Registered Type</Th><Th>Scope</Th><Th>Depends On</Th></tr>
        </thead>
        <tbody>
          <Tr><Td><Code>FirebaseFirestore</Code></Td><Td>LazySingleton</Td><Td>— (configured with persistence + unlimited cache)</Td></Tr>
          <Tr><Td><Code>FirebaseAuthProvider</Code></Td><Td>LazySingleton</Td><Td>—</Td></Tr>
          <Tr><Td><Code>AuthService</Code></Td><Td>LazySingleton</Td><Td><Code>FirebaseAuthProvider</Code></Td></Tr>
          <Tr><Td><Code>StudentDataRepository</Code></Td><Td>LazySingleton</Td><Td><Code>FirebaseFirestore</Code></Td></Tr>
          <Tr><Td><Code>IStudentRepository</Code></Td><Td>LazySingleton (alias)</Td><Td>→ <Code>StudentDataRepository</Code></Td></Tr>
          <Tr><Td><Code>ServantDataRepository</Code></Td><Td>LazySingleton</Td><Td><Code>FirebaseFirestore</Code></Td></Tr>
          <Tr><Td><Code>TeamRepository</Code></Td><Td>LazySingleton</Td><Td><Code>FirebaseFirestore</Code></Td></Tr>
          <Tr><Td><Code>AdminTeamService</Code></Td><Td>LazySingleton</Td><Td><Code>FirebaseFirestore</Code></Td></Tr>
          <Tr><Td><Code>GetStudentsStreamUseCase</Code></Td><Td><strong className="text-zinc-200">Factory</strong></Td><Td><Code>IStudentRepository</Code></Td></Tr>
          <Tr><Td><Code>CanMutateStudentUseCase</Code></Td><Td><strong className="text-zinc-200">Factory</strong></Td><Td>—</Td></Tr>
          <Tr><Td><Code>AppRouter</Code></Td><Td>LazySingleton</Td><Td>—</Td></Tr>
        </tbody>
      </Table>

      <Mermaid chart={charts.diGraph} label="DI graph — arrows = 'is injected into'" />
    </div>
  );
}

export function Routing() {
  return (
    <div className="space-y-6 mt-16">
      <H1>Routing</H1>
      <p className="mb-3">Uses <strong className="text-zinc-200">Navigator 1.0</strong> with <Code>MaterialApp.onGenerateRoute</Code> delegated to <Code>getIt&lt;AppRouter&gt;().onGenerateRoute</Code>. No GoRouter or AutoRoute. All navigation is imperative (<Code>Navigator.pushNamed</Code>).</p>

      <H2>Route Registry — core/constants/routes.dart + app_router.dart</H2>
      <Table>
        <thead>
          <tr><Th>Constant</Th><Th>Path</Th><Th>Permission Gate</Th><Th>Args Type</Th></tr>
        </thead>
        <tbody>
          <Tr><Td><Code>login</Code></Td><Td>/login</Td><Td>None</Td><Td>—</Td></Tr>
          <Tr><Td><Code>register</Code></Td><Td>/register</Td><Td>None</Td><Td>—</Td></Tr>
          <Tr><Td><Code>forgotPassword</Code></Td><Td>/forgot-password</Td><Td>None</Td><Td>—</Td></Tr>
          <Tr><Td><Code>studentList</Code></Td><Td>/students</Td><Td><Code>manageStudents</Code></Td><Td>—</Td></Tr>
          <Tr><Td><Code>studentDetail</Code></Td><Td>/students/detail</Td><Td><Code>manageStudents</Code></Td><Td><Code>StudentDetailArgs</Code></Td></Tr>
          <Tr><Td><Code>studentEdit</Code></Td><Td>/students/edit</Td><Td><Code>manageStudents</Code></Td><Td><Code>StudentEditArgs</Code></Td></Tr>
          <Tr><Td><Code>servantList</Code></Td><Td>/servants</Td><Td><Code>manageServants</Code></Td><Td>—</Td></Tr>
          <Tr><Td><Code>servantDetail</Code></Td><Td>/servants/detail</Td><Td><Code>manageServants</Code></Td><Td><Code>ServantDetailArgs</Code></Td></Tr>
          <Tr><Td><Code>servantEdit</Code></Td><Td>/servants/edit</Td><Td><Code>manageServants</Code></Td><Td><Code>ServantEditArgs</Code></Td></Tr>
          <Tr><Td><Code>teamManagement</Code></Td><Td>/teams</Td><Td><Code>manageTeams</Code></Td><Td>—</Td></Tr>
          <Tr><Td><Code>teamMembers</Code></Td><Td>/teams/members</Td><Td><Code>manageTeams</Code></Td><Td><Code>TeamMembersArgs</Code></Td></Tr>
          <Tr><Td><Code>adminScreen</Code></Td><Td>/admin</Td><Td><Code>accessAdminArea</Code></Td><Td>—</Td></Tr>
          <Tr><Td><Code>devTools</Code></Td><Td>/dev-tools</Td><Td><Code>openDevTools</Code></Td><Td>—</Td></Tr>
        </tbody>
      </Table>

      <Card variant="accent">
        <h4 className="text-zinc-200 font-semibold mb-2">PermissionGate — Route-Level RBAC</h4>
        <p className="mb-2"><Code>AppRouter._buildProtectedRoute()</Code> wraps every guarded screen in <Code>PermissionGate(policy: AccessPolicy(permission: ...))</Code>. The gate reads <Code>AuthUser</Code> from context and calls <Code>user.hasPermission(permission)</Code>. If denied, it renders a denial UI <em>instead</em> of the target screen — the route still pushes but never shows protected content.</p>
        <p>For typed-args routes, <Code>_buildProtectedArgsValidatedRoute&lt;T&gt;</Code> first casts <Code>settings.arguments as T</Code>. A failed cast immediately shows an error message — no permission check is attempted.</p>
      </Card>

      <H2>Auth Gate — RoleUserRoute (role_user_route.dart)</H2>
      <Flow>
        <FlowItem><Code>AuthLoading</Code></FlowItem>
        <FlowArrow />
        <FlowItem>CircularProgressIndicator</FlowItem>
      </Flow>
      <Flow>
        <FlowItem><Code>AuthAuthenticated</Code> / <Code>AuthDegraded</Code></FlowItem>
        <FlowArrow />
        <FlowItem><Code>user.homeDestination</Code> switch</FlowItem>
        <FlowArrow />
        <FlowItem>Role-specific screen</FlowItem>
      </Flow>
      <Flow>
        <FlowItem><Code>AuthNeedsVerification</Code></FlowItem>
        <FlowArrow />
        <FlowItem><Code>VerifyEmailScreen</Code></FlowItem>
      </Flow>
      <Flow>
        <FlowItem><Code>AuthUnauthenticated</Code> / <Code>AuthInitial</Code> / <Code>AuthError</Code></FlowItem>
        <FlowArrow />
        <FlowItem><Code>LoginScreen</Code></FlowItem>
      </Flow>
    </div>
  );
}
