export const charts = {
  archMap: `flowchart TB
    subgraph UI["Presentation Layer"]
        direction TB
        RUR["RoleUserRoute\\nrole_user_route.dart"]
        AR["AppRouter\\ncore/routing/app_router.dart"]
        Screens["Feature Screens"]
        PG["PermissionGate\\ncore/widgets/permission_gate.dart"]
    end
    subgraph BLoC["State Management"]
        AB["AuthBloc"]
        SDB["StudentDataBloc"]
        SDC["StudentProfileCubit"]
        SVC["ServantDataCubit"]
        TC["TeamCubit"]
    end
    subgraph Domain["Domain / Use Cases"]
        GSSE["GetStudentsStreamUseCase"]
        CMSE["CanMutateStudentUseCase"]
        Scope["StudentAccessScope\\nauth_user_permissions.dart"]
    end
    subgraph Data["Data Layer"]
        AuthSvc["AuthService"]
        FAP["FirebaseAuthProvider"]
        SDR["StudentDataRepository"]
        SVR["ServantDataRepository"]
        TR["TeamRepository"]
        ATS["AdminTeamService"]
    end
    subgraph Firebase["Firebase"]
        FA["Firebase Auth"]
        FS_U["Firestore: Users"]
        FS_S["Firestore: Students"]
        FS_C["Firestore: Classes"]
    end

    RUR --> AB
    AR --> PG
    Screens --> SDB & SVC & TC & SDC
    AB --> AuthSvc
    SDB --> GSSE & CMSE & SDR & AuthSvc
    SVC --> SVR & AuthSvc
    TC --> TR & ATS
    GSSE --> Scope --> SDR
    AuthSvc --> FAP
    FAP --> FA & FS_U
    SDR --> FS_S & FS_C
    SVR --> FS_U
    TR --> FS_C
    ATS --> FS_C & FS_U`,

  diGraph: `graph LR
    FI["FirebaseFirestore\\npersistence=ON\\ncache=UNLIMITED"] --> SDR["StudentDataRepository"]
    FI --> SVR["ServantDataRepository"]
    FI --> TR["TeamRepository"]
    FI --> ATS["AdminTeamService"]
    FI --> FAP["FirebaseAuthProvider"]
    FAP --> AS["AuthService"]
    SDR --> ISR["IStudentRepository alias"]
    ISR --> GSSE["GetStudentsStreamUseCase\\nFactory"]
    AS --> AB["AuthBloc"]
    SDR --> SDB["StudentDataBloc"]
    GSSE --> SDB
    AS --> SDB
    SVR --> SVC["ServantDataCubit"]
    AS --> SVC
    TR --> TC["TeamCubit"]
    ATS --> TC
    SDR --> SPC["StudentProfileCubit"]`,

  coldStart: `flowchart TD
    A([Process Start]) --> B["runZonedGuarded()\\nmain.dart"]
    B --> C["WidgetsFlutterBinding.ensureInitialized()"]
    C --> D["Install error handlers\\nFlutterError.onError\\nPlatformDispatcher.instance.onError"]
    D --> E["_initializeFirebase()\\nFirebase.initializeApp(options: DefaultFirebaseOptions)"]
    E --> |UnsupportedError| E2["Firebase.initializeApp() no-options fallback"]
    E --> |success| F
    E2 --> F["configureDependencies()\\ncore/di/injection.dart"]
    F --> G["getIt: FirebaseFirestore\\npersistenceEnabled=true\\ncacheSizeBytes=UNLIMITED"]
    G --> H["getIt: AuthProvider, AuthService\\nRepos, UseCases, AppRouter"]
    H --> I["runApp(ChurchApp())"]
    I --> J["MultiRepositoryProvider\\nTeam + Student + Servant + AdminTeam repos"]
    J --> K["MultiBlocProvider\\nAuthBloc · StudentDataBloc\\nStudentProfileCubit · ServantDataCubit · TeamCubit"]
    K --> L["AuthBloc.add(AuthEventCheckStatus)\\nvia ..add() cascade on creation"]
    K --> M["MaterialApp\\nhome: RoleUserRoute()"]
    L --> N["AuthBloc emits AuthLoading\\nawait authStateChanges.first (timeout 2s)"]
    M --> O["RoleUserRoute: AuthLoading\\n→ CircularProgressIndicator"]
    N --> |null| P["emit AuthUnauthenticated"]
    P --> Q["RoleUserRoute → LoginScreen"]`,

  authStart: `sequenceDiagram
    participant AB as AuthBloc
    participant AS as AuthService
    participant FAP as FirebaseAuthProvider
    participant FA as Firebase Auth
    participant FS as Firestore Users/{uid}
    participant RUR as RoleUserRoute

    AB->>AB: emit AuthLoading
    AB->>AS: authStateChanges.first (timeout 2s)
    AS->>FAP: authStateChanges stream
    FAP->>FA: _auth.authStateChanges()
    FA-->>FAP: User (restored session)
    FAP->>FS: getUserData(uid) default source
    FS-->>FAP: DocumentSnapshot
    FAP-->>AB: AuthUser
    Note over AB: initialUser != null
    AB->>AS: reloadUser()
    AS->>FAP: reloadUser()
    FAP->>FA: user.reload()
    FAP->>FAP: invalidate _userCache[uid]
    AB->>AS: getCurrentAppUser(forceRefresh:true)
    AS->>FAP: getUserData(uid, forceRefresh:true)
    FAP->>FS: get() — skips in-memory cache
    FS-->>FAP: fresh DocumentSnapshot
    FAP-->>AB: AuthUser (fresh)
    AB->>AB: emit AuthAuthenticated(user)
    AB-->>RUR: state change
    RUR->>RUR: user.homeDestination switch
    Note over RUR: admin → AdminDashboardScreen\\nservant → ServantDashboardScreen\\nstudent → StudentProfileScreen`,

  loadStudents: `sequenceDiagram
    participant UI as StudentManagementScreen
    participant SDB as StudentDataBloc
    participant UC as GetStudentsStreamUseCase
    participant Scope as StudentAccessScope
    participant Repo as StudentDataRepository
    participant FS as Firestore

    UI->>SDB: StudentsLoadRequested(actor, teamId?)
    SDB->>SDB: emit StudentDataLoading
    SDB->>SDB: _cancelStudentsSubscription()
    SDB->>UC: call(actor:user, teamId:?)
    UC->>Scope: actor.studentAccessScope
    Note over Scope: servant + 2 assignedTeamIds\\n→ StudentAccessLevel.teams

    alt Single team filter
        UC->>Repo: watchStudentsByClass(teamId)
        Repo->>FS: Students.where(classId==id).snapshots()
    else Multiple teams (this case)
        UC->>Repo: watchStudentsByClasses([id1, id2])
        Repo->>FS: chunk1: Students.where(classId whereIn [id1,id2]).snapshots()
        Repo->>Repo: Rx.combineLatestList(streams)
    else Admin, no filter
        UC->>Repo: watchAllStudents()
        Repo->>FS: Students.orderBy(name).limit(200).snapshots()
    end

    UC->>UC: stream.shareReplay(maxSize:1)
    UC-->>SDB: Stream
    SDB->>SDB: _studentsSubscription = stream.listen(...)
    FS-->>SDB: _StudentsStreamUpdated(rawStudents)
    SDB->>SDB: filter role==student (drop servants)
    SDB->>SDB: sort by name
    SDB->>SDB: apply _lastQuery (in-memory search)
    SDB->>SDB: emit StudentDataLoaded(students)
    SDB-->>UI: BlocBuilder rebuilds list`,

  erDiagram: `erDiagram
    Users {
        string uid PK
        string name
        string email
        string role "admin or servant or student"
        bool isEmailVerified
        string groupId "servant only"
        string assignedTeamId "servant legacy field"
        array assignedTeamIds "servant current field"
        timestamp updatedAt
    }
    Students {
        string docID PK
        string uid "links to Users UID"
        string name
        string imageUrl
        string role "UserRole enum"
        string mobile
        string group "year1 year2 year3"
        string team_name
        string mother_number
        string father_number
        int grade
        string education_stage "preparatory highSchool college"
        string school_college
        string address
        timestamp birthdate
        string father_of_confession
        string notes
        string classId "FK to Classes for query"
    }
    Classes {
        string docID PK
        string name
        string groupId "logical group reference"
        array student_ids "legacy list - may be empty"
    }

    Users ||--o{ Students : "uid references"
    Classes ||--o{ Students : "classId"`,

  loginSequence: `sequenceDiagram
    participant UI as LoginScreen
    participant AB as AuthBloc
    participant FAP as FirebaseAuthProvider
    participant FA as Firebase Auth
    participant FS as Firestore Users/{uid}
    participant RUR as RoleUserRoute

    UI->>AB: AuthEventSignIn(email, pass)
    AB->>AB: emit AuthLoading
    AB->>FAP: logIn(email, pass)
    FAP->>FA: signInWithEmailAndPassword()
    FA-->>FAP: credential

    alt email not verified
        FAP-->>AB: throws EmailNotVerifiedAuthException
        AB->>AB: onEmailNotVerified → emit AuthNeedsVerification
        AB-->>RUR: VerifyEmailScreen
    else verified
        FAP->>FS: Users/{uid}.get()
        FS-->>FAP: doc {uid, name, role, assignedTeamIds, ...}
        FAP->>FAP: _userCache[uid] = AuthUser
        FAP-->>AB: AuthUser
        AB->>AB: emit AuthAuthenticated(user)
        AB-->>RUR: state AuthAuthenticated
        RUR->>RUR: user.homeDestination
        RUR-->>UI: pushes role screen
    end`,

  errorChain: `flowchart LR
    E1["FirebaseAuthException"] --> AM["auth_error_mapper.dart\\nAuthErrorMapper.mapException()"]
    E2["Generic exception"] --> AM
    AM --> AF["AuthFailure subclasses:\\nUserNotFoundFailure\\nWrongPasswordFailure\\nEmailNotVerifiedFailure\\nWeakPasswordFailure\\nEmailAlreadyInUseFailure\\nPasswordResetFailure\\nGenericAuthFailure"]
    AF --> AB["AuthBloc._runAuthAction()\\ncatch AuthFailure → emit AuthError\\ncatch EmailNotVerifiedFailure → special path"]

    E3["Firestore permission-denied"] --> SM["exception_matchers.dart\\nisPermissionDeniedException()\\nstring-based: .contains('permission-denied')"]
    E4["Firestore not-found"] --> SM2["isNotFoundException()\\n.contains('not-found')"]
    E5["Other"] --> GF["GenericStudentFailure(e.toString())"]
    SM --> SF["PermissionDeniedFailure"]
    SM2 --> SF2["StudentNotFoundFailure"]
    SF & SF2 & GF --> SDB["BLoC._emitError()\\n→ debugPrint\\n→ emit *DataError(msg)"]`
};
