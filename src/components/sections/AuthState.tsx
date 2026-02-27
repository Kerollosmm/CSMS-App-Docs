import React from 'react';
import { Card, Tag, Flow, FlowItem, FlowArrow, Details, Trace, Step, Table, Th, Td, Tr, Pre, Code, H1, H2, H3 } from '../ui';
import { Mermaid } from '../Mermaid';
import { charts } from '../../charts';

export function Auth() {
  return (
    <div className="space-y-6">
      <H1>Auth &amp; Roles</H1>

      <H2>Firebase Auth Flows</H2>
      <div className="grid grid-cols-1 gap-4 my-4">
        <Details summary="Sign In" open>
          <Trace>
            <Step num={1}>UI dispatches <Code>AuthEventSignIn(email, password)</Code></Step>
            <Step num={2} file="auth_bloc.dart · _onSignIn()"><Code>_runAuthAction(emitLoading:true)</Code> → emits <Code>AuthLoading</Code></Step>
            <Step num={3} file="firebase_auth_provider.dart · logIn()"><Code>FirebaseAuth.signInWithEmailAndPassword()</Code></Step>
            <Step num={4}>Checks <Code>user.emailVerified</Code>. False → throws <Code>EmailNotVerifiedAuthException</Code> → caught → emit <Code>AuthNeedsVerification</Code></Step>
            <Step num={5} file="firebase_auth_provider.dart · getUserData()">Reads <Code>Firestore: Users/{"{uid}"}</Code> (default source; falls back to cache). Caches in memory <Code>_userCache[uid]</Code>.</Step>
            <Step num={6}>AuthBloc emits <Code>AuthAuthenticated(user)</Code> → <Code>RoleUserRoute</Code> routes to role screen</Step>
          </Trace>
        </Details>

        <Details summary="Sign Up">
          <Trace>
            <Step num={1}>UI dispatches <Code>AuthEventSignUp(email, password, name, role, grade?)</Code></Step>
            <Step num={2}><Code>FirebaseAuth.createUserWithEmailAndPassword()</Code></Step>
            <Step num={3} file="firebase_auth_provider.dart · _saveUserToFirestore()"><Code>_saveUserToFirestore(appUser)</Code> — writes <Code>Users/{"{uid}"}</Code> with <Code>set(merge:true)</Code></Step>
            <Step num={4}><strong className="text-zinc-200">Rollback:</strong> if Firestore write fails before <Code>profileSaved=true</Code>, <Code>createdFirebaseUser.delete()</Code> + sign out. Prevents orphaned Auth accounts.</Step>
            <Step num={5}><Code>user.sendEmailVerification()</Code> — failure logged but swallowed (non-blocking)</Step>
            <Step num={6}>Emits <Code>AuthNeedsVerification</Code></Step>
          </Trace>
        </Details>
      </div>

      <Details summary="Admin Creates User (secondary FirebaseApp — no session disruption)">
        <p className="mb-3">Uses a <strong className="text-zinc-200">cached secondary FirebaseApp</strong> (name: <Code>'admin_account_creator'</Code>) stored in <Code>_secondaryApp</Code>. Lazy-init on first use, reused on subsequent calls. Admin's primary session is never touched.</p>
        <Pre>
{`// firebase_auth_provider.dart · createUserAsAdmin()
final secondaryApp = await _getOrCreateSecondaryApp();
final secondaryAuth = FirebaseAuth.instanceFor(app: secondaryApp);
final credential = await secondaryAuth.createUserWithEmailAndPassword(...);
// save to Firestore Users/{uid}, send verification email
await secondaryAuth.signOut(); // clean up secondary session only`}
        </Pre>
      </Details>

      <H2>RBAC — Permission Matrix</H2>
      <p className="mb-3">All RBAC logic lives in <Code>core/utils/auth_user_permissions.dart</Code> as an extension on <Code>AuthUser</Code>. Client-side only — ensure Firestore Security Rules enforce the same boundaries server-side.</p>
      
      <Table>
        <thead>
          <tr><Th>AppPermission</Th><Th>Admin</Th><Th>Servant</Th><Th>Student</Th></tr>
        </thead>
        <tbody>
          <Tr><Td><Code>accessAdminArea</Code></Td><Td><span className="text-emerald-400 font-bold">✓</span></Td><Td><span className="text-rose-400">✗</span></Td><Td><span className="text-rose-400">✗</span></Td></Tr>
          <Tr><Td><Code>manageServants</Code></Td><Td><span className="text-emerald-400 font-bold">✓</span></Td><Td><span className="text-rose-400">✗</span></Td><Td><span className="text-rose-400">✗</span></Td></Tr>
          <Tr><Td><Code>manageTeams</Code></Td><Td><span className="text-emerald-400 font-bold">✓</span></Td><Td><span className="text-rose-400">✗</span></Td><Td><span className="text-rose-400">✗</span></Td></Tr>
          <Tr><Td><Code>manageStudents</Code></Td><Td><span className="text-emerald-400 font-bold">✓</span></Td><Td><span className="text-emerald-400 font-bold">✓</span> (scope-limited)</Td><Td><span className="text-rose-400">✗</span></Td></Tr>
          <Tr><Td><Code>manageStudentRoles</Code></Td><Td><span className="text-emerald-400 font-bold">✓</span></Td><Td><span className="text-rose-400">✗</span></Td><Td><span className="text-rose-400">✗</span></Td></Tr>
          <Tr><Td><Code>openDevTools</Code></Td><Td><span className="text-emerald-400 font-bold">✓</span></Td><Td><span className="text-rose-400">✗</span></Td><Td><span className="text-rose-400">✗</span></Td></Tr>
          <Tr><Td><Code>viewStudentProfile</Code></Td><Td><span className="text-rose-400">✗</span></Td><Td><span className="text-rose-400">✗</span></Td><Td><span className="text-emerald-400 font-bold">✓</span></Td></Tr>
        </tbody>
      </Table>

      <Card variant="accent">
        <h4 className="text-zinc-200 font-semibold mb-2">StudentAccessScope — Data-Layer RBAC</h4>
        <Pre>
{`// core/utils/auth_user_permissions.dart
extension AuthUserPermissions on AuthUser {
  StudentAccessScope get studentAccessScope {
    if (isAdmin) return const StudentAccessScope.all();
    if (!isServant) return const StudentAccessScope.none();

    final assignedTeamIds = effectiveAssignedTeamIds;
    // effectiveAssignedTeamIds merges: assignedTeamIds (new) + assignedTeamId (legacy field)
    if (assignedTeamIds.isNotEmpty) {
      return StudentAccessScope.teams(assignedTeamIds);
    }
    // Servant with no teams → no student data access at all
    return const StudentAccessScope.none();
  }
}`}
        </Pre>
        <p className="mt-3"><strong className="text-zinc-200">Critical:</strong> Servants MUST have <Code>assignedTeamIds</Code> populated in their Firestore <Code>Users</Code> document. No group-level fallback exists for servants. A servant with an empty list sees zero students.</p>
      </Card>
    </div>
  );
}

export function StateManagement() {
  return (
    <div className="space-y-6 mt-16">
      <H1>State Management</H1>

      <H2>AuthBloc — features/auth/presentation/bloc/</H2>
      <Table>
        <thead>
          <tr><Th>Event</Th><Th>Handler</Th><Th>Emitted States</Th></tr>
        </thead>
        <tbody>
          <Tr><Td><Code>AuthEventCheckStatus</Code></Td><Td><Code>_onCheckStatus</Code></Td><Td><Code>AuthLoading</Code> → <Code>Authenticated</Code> / <Code>Unauthenticated</Code> / <Code>NeedsVerification</Code> / <Code>Degraded</Code></Td></Tr>
          <Tr><Td><Code>AuthEventSignIn</Code></Td><Td><Code>_onSignIn</Code></Td><Td><Code>AuthLoading</Code> → <Code>Authenticated</Code> / <Code>NeedsVerification</Code> / <Code>AuthError</Code></Td></Tr>
          <Tr><Td><Code>AuthEventSignUp</Code></Td><Td><Code>_onSignUp</Code></Td><Td><Code>AuthLoading</Code> → <Code>NeedsVerification</Code> / <Code>AuthError</Code></Td></Tr>
          <Tr><Td><Code>AuthEventSignOut</Code></Td><Td><Code>_onSignOut</Code></Td><Td><Code>AuthLoading</Code> → <Code>Unauthenticated</Code></Td></Tr>
          <Tr><Td><Code>AuthEventSendVerification</Code></Td><Td><Code>_onSendVerification</Code></Td><Td><Code>AuthVerificationSent</Code> / <Code>AuthError</Code></Td></Tr>
          <Tr><Td><Code>AuthEventForgotPassword</Code></Td><Td><Code>_onForgotPassword</Code></Td><Td><Code>AuthLoading</Code> → <Code>AuthPasswordResetSent</Code> / <Code>AuthError</Code></Td></Tr>
          <Tr><Td><Code>AuthEventRefreshUser</Code></Td><Td><Code>_onRefreshUser</Code></Td><Td><Code>Authenticated</Code> / <Code>Unauthenticated</Code> / <Code>Degraded</Code></Td></Tr>
        </tbody>
      </Table>

      <Card variant="orange">
        <h4 className="text-zinc-200 font-semibold mb-2">AuthDegraded State</h4>
        <p>A partial-offline mode: if <Code>getCurrentAppUser()</Code> throws but a cached <Code>lastKnownAppUser</Code> exists with matching UID, the BLoC emits <Code>AuthDegraded(user: cached, message: '...')</Code>. The user navigates to their correct role screen, but a <Code>SnackBar</Code> warns them permissions may be stale. Handled by <Code>BlocListener</Code> in <Code>RoleUserRoute</Code>.</p>
      </Card>

      <H2>StudentDataBloc — features/student/presentation/bloc/student_data/</H2>
      <Table>
        <thead>
          <tr><Th>Event</Th><Th>Notes</Th></tr>
        </thead>
        <tbody>
          <Tr><Td><Code>StudentsLoadRequested(actor, teamId?)</Code></Td><Td>Cancels old subscription, starts new Firestore stream via use case</Td></Tr>
          <Tr><Td><Code>StudentsSearchRequested(query)</Code></Td><Td>Pure in-memory filter on <Code>_allStudents</Code> — zero network calls</Td></Tr>
          <Tr><Td><Code>StudentCreated(actor, student, email?, password?)</Code></Td><Td>Optionally creates Firebase Auth account via <Code>createUserAsAdmin</Code></Td></Tr>
          <Tr><Td><Code>StudentUpdated(actor, student)</Code></Td><Td>Uses Firestore batch if role changes; single update otherwise</Td></Tr>
          <Tr><Td><Code>StudentDeleted(actor, docId)</Code></Td><Td>Deletes Student doc only — linked User doc is intentionally preserved</Td></Tr>
          <Tr><Td><Code>StudentsListeningStopped</Code></Td><Td>Cancels subscription, clears in-memory state, emits <Code>StudentDataInitial</Code></Td></Tr>
          <Tr><Td><Code>_StudentsStreamUpdated</Code> (internal)</Td><Td>Fired by stream listener — drives all UI rebuilds</Td></Tr>
          <Tr><Td><Code>_StreamError</Code> (internal)</Td><Td>Fired by <Code>onError</Code> on the Firestore stream</Td></Tr>
        </tbody>
      </Table>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-4">
        <Card>
          <h4 className="text-zinc-200 font-semibold mb-2">ServantDataCubit</h4>
          <p>Method-based Cubit. Reads <Code>Users</Code> collection filtered by <Code>role == 'servant'</Code>. No real-time stream — fetches on demand with cache-first fallback.</p>
        </Card>
        <Card>
          <h4 className="text-zinc-200 font-semibold mb-2">TeamCubit</h4>
          <p>Works with <Code>TeamRepository</Code> (read-side) and <Code>AdminTeamService</Code> (write-side) against the <Code>Classes</Code> collection. Supports <Code>watchTeamsByGroup()</Code> real-time stream.</p>
        </Card>
      </div>
    </div>
  );
}
