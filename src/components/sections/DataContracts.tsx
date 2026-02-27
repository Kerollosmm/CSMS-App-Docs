import React from 'react';
import { Card, Tag, Flow, FlowItem, FlowArrow, Details, Trace, Step, Table, Th, Td, Tr, Pre, Code, H1, H2, H3 } from '../ui';
import { Mermaid } from '../Mermaid';
import { charts } from '../../charts';

export function Data() {
  return (
    <div className="space-y-6">
      <H1>Data Layer</H1>

      <H2>Repository Overview</H2>
      <Table>
        <thead>
          <tr><Th>Repository</Th><Th>Interface</Th><Th>Collections</Th><Th>Streams</Th></tr>
        </thead>
        <tbody>
          <Tr><Td><Code>StudentDataRepository</Code></Td><Td><Code>IStudentRepository</Code></Td><Td><Code>Students</Code>, <Code>Classes</Code></Td><Td><Code>watchAllStudents</Code>, <Code>watchByClass</Code>, <Code>watchByClasses</Code>, <Code>watchByGroup</Code></Td></Tr>
          <Tr><Td><Code>ServantDataRepository</Code></Td><Td><Code>IServantRepository</Code></Td><Td><Code>Users</Code> (role=servant)</Td><Td>Partial (fetch-based)</Td></Tr>
          <Tr><Td><Code>TeamRepository</Code></Td><Td><Code>ITeamRepository</Code></Td><Td><Code>Classes</Code></Td><Td><Code>watchTeamsByGroup</Code></Td></Tr>
          <Tr><Td><Code>AdminTeamService</Code></Td><Td>None</Td><Td><Code>Classes</Code>, <Code>Users</Code></Td><Td>None</Td></Tr>
          <Tr><Td><Code>FirebaseAuthProvider</Code></Td><Td><Code>AuthProvider</Code></Td><Td><Code>Users</Code></Td><Td><Code>authStateChanges</Code></Td></Tr>
        </tbody>
      </Table>

      <H2>Caching Strategy</H2>
      <Card variant="green">
        <p className="mb-3"><strong className="text-zinc-200">Layer 1 — Firestore SDK offline persistence:</strong> Enabled globally with <Code>cacheSizeBytes: UNLIMITED</Code>. The SDK automatically serves reads from local SQLite when offline.</p>
        <p className="mb-3"><strong className="text-zinc-200">Layer 2 — Explicit cache-first pattern:</strong> Several methods try <Code>Source.cache</Code> explicitly before falling back to <Code>Source.server</Code>:</p>
        <Pre>
{`// student_data_repository.dart · getAllStudents()
try {
  final snap = await query.get(const GetOptions(source: Source.cache));
  if (snap.docs.isNotEmpty) return /* from cache */;
} catch (_) {}
// fallback to server
final snap = await query.get(const GetOptions(source: Source.server));`}
        </Pre>
        <p className="mb-3"><strong className="text-zinc-200">Layer 3 — In-memory AuthUser cache:</strong> <Code>FirebaseAuthProvider._userCache: Map&lt;String, AuthUser&gt;</Code> holds the last fetched user doc. Invalidated by <Code>reloadUser()</Code> and cleared on sign-out.</p>
        <p><strong className="text-zinc-200">Layer 4 — BLoC in-memory student index:</strong> <Code>StudentDataBloc._studentsByDocId: Map&lt;String, StudentModel&gt;</Code> is rebuilt on each stream update. CRUD operations check this before issuing a Firestore read.</p>
      </Card>
    </div>
  );
}

export function Contracts() {
  return (
    <div className="space-y-6 mt-16">
      <H1>Data Contracts</H1>
      <Mermaid chart={charts.erDiagram} label="Firestore ER diagram — collection names from firestore_collections.dart; fields from model files" />

      <H2>AuthUser Model — auth/data/models/auth_user.dart</H2>
      <div className="mb-4">
        <Tag color="purple">freezed</Tag> <Tag color="blue">json_serializable</Tag>
      </div>
      <Table>
        <thead>
          <tr><Th>Field</Th><Th>Type</Th><Th>Default</Th><Th>Notes</Th></tr>
        </thead>
        <tbody>
          <Tr><Td><Code>uid</Code></Td><Td>String</Td><Td>required</Td><Td>Firebase Auth UID = Firestore doc ID in Users</Td></Tr>
          <Tr><Td><Code>email</Code></Td><Td>String</Td><Td>required</Td><Td>{' '}</Td></Tr>
          <Tr><Td><Code>name</Code></Td><Td>String</Td><Td>required</Td><Td>{' '}</Td></Tr>
          <Tr><Td><Code>role</Code></Td><Td>UserRole</Td><Td>required</Td><Td><Code>servant | student | admin</Code></Td></Tr>
          <Tr><Td><Code>isEmailVerified</Code></Td><Td>bool</Td><Td><Code>false</Code></Td><Td>{' '}</Td></Tr>
          <Tr><Td><Code>groupId</Code></Td><Td>String?</Td><Td>null</Td><Td>Servant's group assignment</Td></Tr>
          <Tr><Td><Code>assignedTeamIds</Code></Td><Td>List&lt;String&gt;</Td><Td><Code>[]</Code></Td><Td>Current multi-team field</Td></Tr>
          <Tr><Td><Code>assignedTeamId</Code></Td><Td>String?</Td><Td>null</Td><Td>Legacy single-team field; merged via <Code>effectiveAssignedTeamIds</Code></Td></Tr>
        </tbody>
      </Table>

      <H2>StudentModel — student/data/models/student_model.dart</H2>
      <div className="mb-4">
        <Tag color="purple">freezed</Tag> <Tag color="blue">json_serializable</Tag>
      </div>
      <Table>
        <thead>
          <tr><Th>JSON Key</Th><Th>Dart Field</Th><Th>Type</Th></tr>
        </thead>
        <tbody>
          <Tr><Td><Code>uid</Code></Td><Td><Code>uid</Code></Td><Td>String</Td></Tr>
          <Tr><Td><Code>docID</Code></Td><Td><Code>docID</Code></Td><Td>String — injected from <Code>doc.id</Code> in <Code>fromMap()</Code></Td></Tr>
          <Tr><Td><Code>name</Code></Td><Td><Code>name</Code></Td><Td>String</Td></Tr>
          <Tr><Td><Code>imageUrl</Code></Td><Td><Code>imageUrl</Code></Td><Td>String?</Td></Tr>
          <Tr><Td><Code>role</Code></Td><Td><Code>role</Code></Td><Td>UserRole</Td></Tr>
          <Tr><Td><Code>mobile</Code></Td><Td><Code>mobile</Code></Td><Td>String</Td></Tr>
          <Tr><Td><Code>group</Code></Td><Td><Code>group</Code></Td><Td>Group (year1/year2/year3)</Td></Tr>
          <Tr><Td><Code>team_name</Code></Td><Td><Code>teamName</Code></Td><Td>String</Td></Tr>
          <Tr><Td><Code>mother_number</Code></Td><Td><Code>motherPhone</Code></Td><Td>String</Td></Tr>
          <Tr><Td><Code>father_number</Code></Td><Td><Code>fatherPhone</Code></Td><Td>String</Td></Tr>
          <Tr><Td><Code>grade</Code></Td><Td><Code>grade</Code></Td><Td>int</Td></Tr>
          <Tr><Td><Code>education_stage</Code></Td><Td><Code>educationStage</Code></Td><Td>EducationStage</Td></Tr>
          <Tr><Td><Code>school_college</Code></Td><Td><Code>school</Code></Td><Td>String?</Td></Tr>
          <Tr><Td><Code>address</Code></Td><Td><Code>address</Code></Td><Td>String?</Td></Tr>
          <Tr><Td><Code>birthdate</Code></Td><Td><Code>birthdate</Code></Td><Td>DateTime? via <Code>FirestoreTimestampConverter</Code></Td></Tr>
          <Tr><Td><Code>father_of_confession</Code></Td><Td><Code>fatherOfConfession</Code></Td><Td>String</Td></Tr>
          <Tr><Td><Code>notes</Code></Td><Td><Code>notes</Code></Td><Td>String?</Td></Tr>
          <Tr><Td><Code>classId</Code></Td><Td><Code>classId</Code></Td><Td>String? — enables <Code>where classId==x</Code> without Classes collection join</Td></Tr>
        </tbody>
      </Table>
    </div>
  );
}
