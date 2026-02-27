import React from 'react';
import { Card, Tag, Flow, FlowItem, FlowArrow, Details, Trace, Step, Table, Th, Td, Tr, Pre, Code, H1, H2, H3 } from '../ui';
import { Mermaid } from '../Mermaid';
import { charts } from '../../charts';

export function Requests() {
  return (
    <div className="space-y-6">
      <H1>Firestore Requests Catalog</H1>
      <p className="mb-3">No HTTP endpoints or Cloud Functions calls found in the analysed source. All backend interaction is Firestore.</p>

      <Table>
        <thead>
          <tr><Th>Operation</Th><Th>Collection</Th><Th>Query / Options</Th><Th>Call Site</Th></tr>
        </thead>
        <tbody>
          <Tr><Td>Read user on login/startup</Td><Td><Code>Users/{"{uid}"}</Code></Td><Td>doc.get() default → cache fallback on timeout</Td><Td><Code>FirebaseAuthProvider.getUserData()</Code></Td></Tr>
          <Tr><Td>Write user on register</Td><Td><Code>Users/{"{uid}"}</Code></Td><Td><Code>set(merge:true)</Code></Td><Td><Code>_saveUserToFirestore()</Code></Td></Tr>
          <Tr><Td>Stream all students (admin)</Td><Td><Code>Students</Code></Td><Td><Code>.orderBy('name').limit(200).snapshots()</Code></Td><Td><Code>watchAllStudents()</Code></Td></Tr>
          <Tr><Td>Stream students by class</Td><Td><Code>Students</Code></Td><Td><Code>.where('classId', ==, id).snapshots()</Code></Td><Td><Code>watchStudentsByClass(id)</Code></Td></Tr>
          <Tr><Td>Stream students multi-class</Td><Td><Code>Students</Code></Td><Td>N × <Code>.where('classId', whereIn, chunk≤10).snapshots()</Code> merged via <Code>Rx.combineLatestList</Code></Td><Td><Code>watchStudentsByClasses(ids)</Code></Td></Tr>
          <Tr><Td>Stream students by group</Td><Td><Code>Students</Code></Td><Td><Code>.where('group', ==, name).snapshots()</Code></Td><Td><Code>watchStudentsByGroup()</Code></Td></Tr>
          <Tr><Td>Paged student fetch</Td><Td><Code>Students</Code></Td><Td><Code>.orderBy('name').limit(n).startAfterDocument(lastDoc)</Code></Td><Td><Code>getAllStudents(limit, lastDocument?)</Code></Td></Tr>
          <Tr><Td>Read class → fetch students (fallback)</Td><Td><Code>Classes/{"{id}"}</Code> then <Code>Students</Code></Td><Td>doc.get() → read <Code>student_ids[]</Code> → chunked <Code>whereIn</Code> on Students</Td><Td><Code>getStudentsByClass()</Code> N+1 path</Td></Tr>
          <Tr><Td>Create student</Td><Td><Code>Students/{"{docId}"}</Code></Td><Td><Code>set()</Code></Td><Td><Code>StudentCreated</Code> event handler</Td></Tr>
          <Tr><Td>Update student (no role change)</Td><Td><Code>Students/{"{docId}"}</Code></Td><Td><Code>update()</Code></Td><Td><Code>StudentUpdated</Code> handler</Td></Tr>
          <Tr><Td><strong className="text-zinc-200">Batch: update student + sync user role</strong></Td><Td><Code>Students/{"{docId}"}</Code> + <Code>Users/{"{uid}"}</Code></Td><Td>WriteBatch: <Code>update</Code> student + <Code>set(merge:true)</Code> user</Td><Td><Code>updateStudentAndSyncLinkedUserRole()</Code></Td></Tr>
          <Tr><Td>Delete student</Td><Td><Code>Students/{"{docId}"}</Code></Td><Td><Code>delete()</Code></Td><Td><Code>StudentDeleted</Code> handler</Td></Tr>
          <Tr><Td>List servants</Td><Td><Code>Users</Code></Td><Td><Code>.where('role', ==, 'servant')</Code></Td><Td><Code>ServantDataRepository._servantsQuery</Code></Td></Tr>
          <Tr><Td>Stream teams by group</Td><Td><Code>Classes</Code></Td><Td><Code>.where('groupId', ==, id).orderBy('name').snapshots()</Code></Td><Td><Code>TeamRepository.watchTeamsByGroup()</Code></Td></Tr>
        </tbody>
      </Table>

      <H2>Login → Role → Route Sequence Diagram</H2>
      <Mermaid chart={charts.loginSequence} label="Login sequence — one Firestore read after successful Firebase Auth" />
    </div>
  );
}

export function Errors() {
  return (
    <div className="space-y-6 mt-16">
      <H1>Observability &amp; Error Handling</H1>
      <Mermaid chart={charts.errorChain} label="Error propagation chain — auth and data paths" />

      <H2>Exception vs Failure Separation</H2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-4">
        <Card>
          <h4 className="text-zinc-200 font-semibold mb-2">Auth: Exceptions → Failures via Mapper</h4>
          <p> <Code>FirebaseAuthProvider</Code> throws typed exception classes (<Code>UserNotFoundAuthException</Code>, etc.) from <Code>auth/domain/failures/auth_exceptions.dart</Code>. <Code>AuthService</Code> calls <Code>AuthErrorMapper.mapException(e)</Code> which converts them to <Code>AuthFailure</Code> subclasses. The BLoC catches <Code>AuthFailure</Code> — never the raw Firebase exceptions.</p>
        </Card>
        <Card>
          <h4 className="text-zinc-200 font-semibold mb-2">Data: mapExceptionToStudentFailure()</h4>
          <p>Helper in <Code>student_failures.dart</Code> uses string-based matching via <Code>exception_matchers.dart</Code>. <Code>isPermissionDeniedException</Code> checks <Code>error.toString().contains('permission-denied')</Code>. Practical but fragile — a Firestore exception whose message format changes would break classification silently.</p>
        </Card>
      </div>

      <H2>Global Error Boundary</H2>
      <Pre>
{`// main.dart
runZonedGuarded(
  () async { /* ... boot sequence ... */ },
  (error, stack) {
    debugPrint('Uncaught application error: $error');
    debugPrintStack(stackTrace: stack);
  },
);`}
      </Pre>

      <Card variant="red">
        <p><strong className="text-zinc-200">No crash reporter in the analysed code.</strong> <Code>debugPrint</Code> is invisible in release builds. Firebase Crashlytics, Sentry, or similar would need to be added to the zone error handler and <Code>FlutterError.onError</Code> for production observability.</p>
      </Card>
    </div>
  );
}
