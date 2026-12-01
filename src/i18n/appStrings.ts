import type { AppLanguage } from '../types/models';

export interface AppStrings {
  universityBanner: string;
  facultySubtitle: string;
  batchBadge: string;
  navHome: string;
  navLeads: string;
  navNotes: string;
  navBaithulMaal: string;
  navElection: string;
  utilitiesTitle: string;
  adminTitle: string;
  allLabel: string;
  departmentLabel: string;
  degreeTypeLabel: string;
  specialTrackLabel: string;
  selectedTrackLabel: string;
  changeTrackFilter: string;
  pinnedAlertsTitle: string;
  urgentTag: string;
  noticeTag: string;
  todaysTimetableTitle: string;
  batchOfficialTab: string;
  myPersonalTab: string;
  addPersonalSlot: string;
  editSlot: string;
  deleteSlot: string;
  noClassesMessage: string;
  personalEmptyHint: string;
  subjectCodeLabel: string;
  subjectNameLabel: string;
  timeRangeLabel: string;
  startTimeLabel: string;
  endTimeLabel: string;
  lecturerLabel: string;
  hallOrZoomLabel: string;
  dayOfWeekLabel: string;
  saveLabel: string;
  cancelLabel: string;
  closeLabel: string;
  quickServicesTitle: string;
  gpaCalculatorShort: string;
  attendanceShort: string;
  directoryShort: string;
  adminShort: string;
  // Student Account & Privacy
  studentSignInTitle: string;
  studentSignInSubtitle: string;
  studentSignInTab: string;
  studentSignUpTab: string;
  studentPinLabel: string;
  studentLoginButton: string;
  createAccountButton: string;
  switchAccountLabel: string;
  signOutLabel: string;
  privateAccountNotice: string;
  personalDuePrivacyNote: string;
  demoAccountsHint: string;
  invalidRegFormatError: string;
  wrongStudentPinError: string;
  notRegisteredError: string;
  welcomeStudentPrefix: string;
  enrollmentSubmittedTitle: string;
  enrollmentSubmittedMessage: string;
  pendingApprovalError: string;
  rejectedEnrollmentError: string;
  alreadyEnrolledError: string;
  missingEnrollFieldsError: string;
  enrollInfoNotice: string;
  pendingEnrollmentsTitle: string;
  noPendingEnrollments: string;
  approveStudentButton: string;
  rejectStudentButton: string;
  pendingBadge: string;
  rejectedBadge: string;
  // Leads Hub
  leadsHubTitle: string;
  leadsHubSubtitle: string;
  appointedLeadsTitle: string;
  threeLeadsBadge: string;
  leadUpdatesTitle: string;
  noUpdatesForTrack: string;
  postedByLabel: string;
  contactLabel: string;
  // Notes Hub
  notesHubTitle: string;
  notesHubSubtitle: string;
  searchNotesHint: string;
  shareNoteButton: string;
  shareNoteDialogTitle: string;
  noteTitleLabel: string;
  noteSubjectLabel: string;
  noteTypeLabel: string;
  noteLinkOrDetailsLabel: string;
  authorNameLabel: string;
  authorRegNoLabel: string;
  sharedByPrefix: string;
  openNoteDetails: string;
  noNotesFound: string;
  // Baithul Maal
  baithulMaalTitle: string;
  baithulMaalSubtitle: string;
  personalDueTitle: string;
  enterRegNoHint: string;
  checkDueButton: string;
  amountToPayLabel: string;
  paidAmountLabel: string;
  totalFeeLabel: string;
  clearedStatus: string;
  duePendingStatus: string;
  regNoNotFound: string;
  tryDemoRegNos: string;
  publicBatchFundTitle: string;
  currentBalanceLabel: string;
  totalIncomeLabel: string;
  totalExpensesLabel: string;
  transactionLedgerTitle: string;
  incomeTag: string;
  expenseTag: string;
  // Election Hub
  electionTitle: string;
  electionSubtitle: string;
  turnoutMeterTitle: string;
  votesCastLabel: string;
  votingScheduleTitle: string;
  votingOpenBadge: string;
  votingClosedBadge: string;
  regNoVerifyLabel: string;
  verifyAndVoteHint: string;
  castVoteButton: string;
  alreadyVotedMessage: string;
  invalidRegNoMessage: string;
  voteSuccessMessage: string;
  manifestoLabel: string;
  resultsChartTitle: string;
  votesLabel: string;
  // Utilities
  gpaTitle: string;
  gpaSubtitle: string;
  currentGpaLabel: string;
  totalCreditsLabel: string;
  addCourseButton: string;
  courseNameHint: string;
  creditsLabel: string;
  gradeLabel: string;
  attendanceTitle: string;
  attendanceSubtitle: string;
  target80Label: string;
  eligibleLabel: string;
  belowTargetLabel: string;
  attendedButton: string;
  missedButton: string;
  directoryTitle: string;
  directorySubtitle: string;
  searchDirectoryHint: string;
  // Admin Panel (Full CRUD)
  adminLockTitle: string;
  adminLockSubtitle: string;
  enterPinLabel: string;
  demoPinHint: string;
  unlockButton: string;
  wrongPinError: string;
  lockSessionButton: string;
  adminTabTimetableAlerts: string;
  adminTabLeadUpdates: string;
  adminTabNotes: string;
  adminTabBaithulMaal: string;
  adminTabElection: string;
  adminTabStudents: string;
  addAlertTitle: string;
  alertTitleTaLabel: string;
  alertTitleEnLabel: string;
  alertBodyTaLabel: string;
  alertBodyEnLabel: string;
  markUrgentLabel: string;
  publishAlertButton: string;
  addOfficialClassTitle: string;
  publishClassButton: string;
  postLeadUpdateTitle: string;
  leadNameLabel: string;
  publishUpdateButton: string;
  addTransactionTitle: string;
  txTitleTaLabel: string;
  txTitleEnLabel: string;
  amountLkrLabel: string;
  incomeOption: string;
  expenseOption: string;
  recordTransactionButton: string;
  updateStudentDueTitle: string;
  recordPaymentButton: string;
  electionControlTitle: string;
  toggleVotingStatus: string;
  resetDemoVotes: string;
  actionSavedToast: string;
  editAction: string;
  addNewAction: string;
  manageAlertsTitle: string;
  manageTimetableTitle: string;
  manageLeadsTitle: string;
  manageUpdatesTitle: string;
  manageNotesTitle: string;
  manageTransactionsTitle: string;
  manageStudentDuesTitle: string;
  manageCandidatesTitle: string;
  manageStudentsTitle: string;
  hometownLabel: string;
  phoneLabel: string;
  roleTitleEnLabel: string;
  roleTitleTaLabel: string;
  manifestoTaLabel: string;
  manifestoEnLabel: string;
  remarksTaLabel: string;
  remarksEnLabel: string;
  // Election Results Lock & 6-Member Election Committee
  resultsLockedTitle: string;
  resultsLockedSubtitle: string;
  resultsReleaseAtLabel: string;
  committeeOnlyAccessNote: string;
  committeeEarlyAccessBadge: string;
  adminEarlyAccessBadge: string;
  officialResultsReleasedBadge: string;
  appointedCommitteeListTitle: string;
  committeeManagementTitle: string;
  committeeFullError: string;
  appointCommitteeMemberTitle: string;
  resultsScheduleTitle: string;
  releaseNowButton: string;
  schedulePlus1Hour: string;
  schedulePlus2Hours: string;
  customReleaseTimeButton: string;
  customReleaseDialogTitle: string;
  dateYmdLabel: string;
  timeHmLabel: string;
  invalidDateTimeError: string;
  liveAdminResultsPreviewTitle: string;
  emailLabel: string;
  enterPinOrAdminEmailLabel: string;
  adminEmailHint: string;
  wrongPinOrEmailError: string;
  manageAdminEmailsTitle: string;
  addAdminEmailPlaceholder: string;
  addAdminEmailButton: string;
  primaryAdminBadge: string;
  authorizedAdminUnlockBanner: string;
  instantAdminUnlockBtn: string;
  adminTabBranding: string;
  brandingSettingsTitle: string;
  portalLogoLabel: string;
  portalHeroLabel: string;
  brandWordmarkLabel: string;
  universityNameEnLabel: string;
  universityNameTaLabel: string;
  facultyNameEnLabel: string;
  facultyNameTaLabel: string;
  batchBadgeEnLabel: string;
  batchBadgeTaLabel: string;
  uploadImageButton: string;
  resetDefaultButton: string;
  imageUrlPlaceholder: string;
  candidatePhotoLabel: string;
  googleSignInTitle: string;
  googleSignInSubtitle: string;
  googleSignInButton: string;
  googleSignedInAsLabel: string;
  switchGoogleAccountButton: string;
  googleAuthRequiredError: string;
  googleAdminDetectedBanner: string;
  googleAdminRequiredNotice: string;
  autoMatchedProfileHint: string;
  courseTitleLabel: string;
  alertPhotoLabel: string;
  removePhotoButton: string;
  pollsSectionTitle: string;
  managePollsTitle: string;
  addPollTitle: string;
  pollQuestionTaLabel: string;
  pollQuestionEnLabel: string;
  pollOptionsLabel: string;
  addPollOptionBtn: string;
  pollOpenBadge: string;
  pollClosedBadge: string;
  pollVotedBadge: string;
  totalPollVotesLabel: string;
  pollStatusToggleLabel: string;
  gpaHomeSubtitle: string;
  openGpaCalculatorBtn: string;
  commandBoxTitle: string;
  commandBoxSubtitle: string;
  commandBoxPlaceholder: string;
  commandBoxAnalyzeBtn: string;
  commandBoxAnalyzingBtn: string;
  commandPreviewTitle: string;
  commandWhereLabel: string;
  commandHowLabel: string;
  commandReasoningLabel: string;
  commandEasyEnglishLabel: string;
  commandTamilLabel: string;
  commandApproveBtn: string;
  commandCancelBtn: string;
  commandApprovedToast: string;
  commandErrorGeneric: string;
  commandPhotoOptionalLabel: string;
  homeQuickHubTitle: string;
  homeNotesCardDesc: string;
  homeLeadsCardDesc: string;
  homeFundCardDesc: string;
  homeSwitchTrackBtn: string;
  homeMyTrackBtn: string;
  homeFilterTracksBtn: string;
  homeElectionLiveNotice: string;
  homeViewPhotoLabel: string;
  voiceAnnouncementLabel: string;
  voiceRecordStartBtn: string;
  voiceRecordStopBtn: string;
  voiceUploadBtn: string;
  voiceRemoveBtn: string;
  voiceRecordingStatus: string;
  voiceSizeTooLargeError: string;
  voiceMicPermissionError: string;
  voicePlayerLabel: string;
  voiceDictateStartBtn: string;
  voiceDictateListeningBtn: string;
  voiceQuickExampleLabel: string;
  homeStudentIdentityKicker: string;
  profilePhotoModalTitle: string;
  profilePhotoHint: string;
  uploadProfilePhotoBtn: string;
  changeProfilePhotoBtn: string;
  removeProfilePhotoBtn: string;
  optionalProfilePhotoLabel: string;
  profilePhotoSavedToast: string;
  profilePhotoRemovedToast: string;
  profilePhotoErrorToast: string;
}

const tamilStrings: AppStrings = {
  universityBanner: 'இலங்கை தென்கிழக்குப் பல்கலைக்கழகம் (SEUSL)',
  facultySubtitle: 'இஸ்லாமிய கற்கைகள் & அரபு மொழி பீடம் (FIA)',
  batchBadge: '22/23 தொகுதி • 2ம் வருடம்',
  navHome: 'முகப்பு',
  navLeads: 'பிரிவுகள்',
  navNotes: 'நோட்ஸ்',
  navBaithulMaal: 'நிதியம்',
  navElection: 'தேர்தல்',
  utilitiesTitle: 'மாணவர் சேவைகள்',
  adminTitle: 'நிர்வாகப் பகுதி',
  allLabel: 'அனைத்தும்',
  departmentLabel: 'துறை (Department)',
  degreeTypeLabel: 'பட்டப் பிரிவு (Degree)',
  specialTrackLabel: 'சிறப்புப் பாடப் பிரிவு',
  selectedTrackLabel: 'தேர்ந்தெடுத்த பிரிவு',
  changeTrackFilter: 'உங்கள் துறை மற்றும் பிரிவைத் தேர்ந்தெடுக்கவும்',
  pinnedAlertsTitle: 'முக்கிய & அவசர அறிவிப்புகள்',
  urgentTag: 'அவசரம்',
  noticeTag: 'அறிவிப்பு',
  todaysTimetableTitle: 'இன்றைய நேர அட்டவணை',
  batchOfficialTab: 'பீடத்தின் அட்டவணை',
  myPersonalTab: 'எனது அட்டவணை',
  addPersonalSlot: 'புதிய நேரம் சேர்',
  editSlot: 'திருத்து',
  deleteSlot: 'நீக்கு',
  noClassesMessage: 'இந்தப் பிரிவுக்கு இன்றைய வகுப்புகள் இல்லை.',
  personalEmptyHint: "உங்கள் தனிப்பட்ட கற்றல் நேர அட்டவணையை உருவாக்க '+ புதிய நேரம் சேர்' என்பதைத் தட்டவும்.",
  subjectCodeLabel: 'பாடக் குறியீடு (எ.கா: IBM 22013)',
  subjectNameLabel: 'Course Title',
  timeRangeLabel: 'நேரம்',
  startTimeLabel: 'தொடங்கும் நேரம் (எ.கா: 08:30 AM)',
  endTimeLabel: 'முடியும் நேரம் (எ.கா: 10:30 AM)',
  lecturerLabel: 'விரிவுரையாளர் / குறிப்பு',
  hallOrZoomLabel: 'அறை / Zoom இணைப்பு',
  dayOfWeekLabel: 'நாள் (எ.கா: இன்று / திங்கள்)',
  saveLabel: 'சேமி',
  cancelLabel: 'ரத்து',
  closeLabel: 'மூடு',
  quickServicesTitle: 'மாணவர் சேவை',
  gpaCalculatorShort: 'GPA கணிப்பான்',
  attendanceShort: 'வரவு 80%',
  directoryShort: 'மாணவர் பட்டியல்',
  adminShort: 'நிர்வாகம்',
  studentSignInTitle: 'மாணவர் கணக்கு உள்நுழைவு',
  studentSignInSubtitle: 'Google மூலம் இணைந்த பிறகு உங்கள் விபரங்கள் மற்றும் 4 இலக்க PIN கொண்டு பதிவு செய்யவும் அல்லது உள்நுழையவும்.',
  studentSignInTab: 'உள்நுழைக',
  studentSignUpTab: 'மாணவர் பதிவு (Enroll)',
  studentPinLabel: '4 இலக்க PIN (4 digits)',
  studentLoginButton: 'எனது கணக்கில் நுழை',
  createAccountButton: 'அனுமதிக்காகப் பதிவு செய்',
  switchAccountLabel: 'கணக்கு மாற்று',
  signOutLabel: 'வெளியேறு',
  privateAccountNotice: 'தனிப்பட்ட கணக்கு பாதுகாப்பு: உங்கள் தனிப்பட்ட நிலுவை, GPA மற்றும் அட்டவணை உங்களுக்கு மட்டுமே காட்டப்படும்.',
  personalDuePrivacyNote: 'தனியுரிமைப் பாதுகாப்பு: உங்கள் பதிவு எண்ணுக்குரிய பைத்துல் மால் நிலுவை மட்டுமே இங்கே காட்டப்படுகிறது. பிற மாணவர்களின் நிலுவை மறைக்கப்பட்டுள்ளது.',
  demoAccountsHint: '',
  invalidRegFormatError: 'சரியான பதிவு எண்ணை உள்ளிடவும்: SEU/IS/22/IC/000 (Islamic Studies) அல்லது SEU/IS/22/AL/000 (Arabic Language).',
  wrongStudentPinError: 'தவறான PIN எண். மீண்டும் முயற்சிக்கவும்.',
  notRegisteredError: "உங்கள் பதிவு எண் இன்னும் அனுமதிக்கப்படவில்லை. 'மாணவர் பதிவு (Enroll)' மூலம் விண்ணப்பிக்கவும்.",
  welcomeStudentPrefix: 'வணக்கம்,',
  enrollmentSubmittedTitle: 'மாணவர் பதிவு சமர்ப்பிக்கப்பட்டது!',
  enrollmentSubmittedMessage: 'உங்கள் விண்ணப்பம் Admin சரிபார்ப்பிற்காகக் காத்திருக்கிறது. Admin அனுமதித்த பிறகு உங்கள் Reg No & 4 இலக்க PIN மூலம் உள்நுழையலாம்.',
  pendingApprovalError: 'உங்கள் பதிவு இன்னும் Admin அனுமதிக்காகக் காத்திருக்கிறது. Admin அனுமதித்த பிறகு உள்நுழையவும்.',
  rejectedEnrollmentError: 'உங்கள் பதிவு விண்ணப்பம் Admin-ஆல் நிராகரிக்கப்பட்டது. FIA 22/23 Admin-ஐத் தொடர்பு கொள்ளவும்.',
  alreadyEnrolledError: 'இந்தப் பதிவு எண் ஏற்கனவே அனுமதிக்கப்பட்டுள்ளது. உங்கள் 4 இலக்க PIN கொண்டு உள்நுழையவும்.',
  missingEnrollFieldsError: 'Name, Contact Number, City மற்றும் சரியான 4 இலக்க PIN-ஐ உள்ளிடவும்.',
  enrollInfoNotice: 'பாதுகாப்பு விதி: வெளியாட்கள் உள்ளே வருவதைத் தடுக்க, புதிய மாணவர் பதிவுகளை Admin சரிபார்த்து அனுமதித்த பின்னரே உள்நுழைய முடியும்.',
  pendingEnrollmentsTitle: 'அனுமதிக்காகக் காத்திருக்கும் மாணவர் விண்ணப்பங்கள்',
  noPendingEnrollments: 'அனுமதிக்காகக் காத்திருக்கும் புதிய விண்ணப்பங்கள் இல்லை.',
  approveStudentButton: 'அனுமதி',
  rejectStudentButton: 'நிராகரி',
  pendingBadge: 'காத்திருப்பில்',
  rejectedBadge: 'நிராகரிக்கப்பட்டது',
  leadsHubTitle: 'பிரிவுப் பொறுப்பாளர்கள் & முக்கிய விடயங்கள்',
  leadsHubSubtitle: 'General & Special பிரிவுகளுக்கான நியமிக்கப்பட்ட 3 பொறுப்பாளர்கள் மற்றும் வழிகாட்டுதல்கள்',
  appointedLeadsTitle: 'நியமிக்கப்பட்ட பொறுப்பாளர்கள் (3 Leads)',
  threeLeadsBadge: '3 பொறுப்பாளர்கள்',
  leadUpdatesTitle: 'பிரிவுக்கான முக்கிய விடயங்கள் & அப்டேட்கள்',
  noUpdatesForTrack: 'இந்தப் பிரிவுக்கு இதுவரை புதிய அப்டேட்கள் இல்லை.',
  postedByLabel: 'பகிர்ந்தவர்',
  contactLabel: 'தொடர்பு',
  notesHubTitle: 'நோட்ஸ் பகிர்வு மையம்',
  notesHubSubtitle: 'மாணவர்களின் பாடக் குறிப்புகள், சுருக்கங்கள் & PDF இணைப்புகள்',
  searchNotesHint: 'தலைப்பு அல்லது பாடத்தால் தேடுக...',
  shareNoteButton: 'Note பகிர்',
  shareNoteDialogTitle: 'புதிய Note / குறிப்பு பகிர்க',
  noteTitleLabel: 'Note தலைப்பு',
  noteSubjectLabel: 'பாடம் (Subject / Module)',
  noteTypeLabel: 'வகை (PDF / Drive / சுருக்கம்)',
  noteLinkOrDetailsLabel: 'Google Drive இணைப்பு அல்லது பாடக் குறிப்பு',
  authorNameLabel: 'பெயர் (Name)',
  authorRegNoLabel: 'பதிவு எண் (Registration No)',
  sharedByPrefix: 'பகிர்ந்தவர்:',
  openNoteDetails: 'முழு விபரம் காண்க',
  noNotesFound: 'தேடிய Note எதுவும் கிடைக்கவில்லை.',
  baithulMaalTitle: 'பைத்துல் மால் நிதி & எனது நிலுவை',
  baithulMaalSubtitle: 'தனிப்பட்ட மாணவர் நிலுவை (தனிப்பட்டது) & பொது நிதி வெளிப்படைத்தன்மை',
  personalDueTitle: 'எனது பைத்துல் மால் நிலுவை (My Due)',
  enterRegNoHint: 'பதிவு எண் (உ-ம்: SEU/IS/22/IC/000 அல்லது SEU/IS/22/AL/000)',
  checkDueButton: 'சரிபார்',
  amountToPayLabel: 'நீங்கள் செலுத்த வேண்டிய நிலுவை',
  paidAmountLabel: 'செலுத்திய தொகை',
  totalFeeLabel: 'மொத்தக் கட்டணம்',
  clearedStatus: 'முழுமையாகச் செலுத்தப்பட்டது',
  duePendingStatus: 'நிலுவை உள்ளது',
  regNoNotFound: 'உங்கள் பதிவு எண்ணுக்குரிய பைத்துல் மால் தகவல் இன்னும் சேர்க்கப்படவில்லை.',
  tryDemoRegNos: 'மாதிரி பதிவு எண்கள்:',
  publicBatchFundTitle: 'பொதுவான Batch பைத்துல் மால் கணக்கு',
  currentBalanceLabel: 'தற்போதைய இருப்பு',
  totalIncomeLabel: 'மொத்த வரவு',
  totalExpensesLabel: 'மொத்த செலவு',
  transactionLedgerTitle: 'பொது வரவு - செலவுப் பட்டியல்',
  incomeTag: 'வரவு',
  expenseTag: 'செலவு',
  electionTitle: 'மாணவர் ஒன்றியத் தேர்தல் மையம்',
  electionSubtitle: 'FIA 22/23 ஒன்றியத் தேர்தல் • உங்கள் கணக்கின் மூலம் பாதுகாப்பான ஒருமுறை வாக்குப்பதிவு',
  turnoutMeterTitle: 'நேரடி வாக்குப்பதிவு விகிதம் (Live Turnout)',
  votesCastLabel: 'வாக்குகள் பதிவு',
  votingScheduleTitle: 'தேர்தல் கால அட்டவணை',
  votingOpenBadge: 'வாக்குப்பதிவு நடைபெறுகிறது',
  votingClosedBadge: 'வாக்குப்பதிவு நிறைவடைந்தது',
  regNoVerifyLabel: 'அங்கீகரிக்கப்பட்ட வாக்காளர்',
  verifyAndVoteHint: 'உங்கள் உள்நுழைந்த பதிவு எண்ணிற்கு ஒவ்வொரு பதவிக்கும் ஒருமுறை மட்டுமே வாக்களிக்க முடியும்.',
  castVoteButton: 'வாக்களிக்கவும்',
  alreadyVotedMessage: 'இந்தப் பதவிக்கு உங்கள் வாக்கு ஏற்கனவே பதிவு செய்யப்பட்டுள்ளது!',
  invalidRegNoMessage: 'சரியான SEU/IS/22/IC/000 அல்லது SEU/IS/22/AL/000 பதிவு எண்ணை உள்ளிடவும்.',
  voteSuccessMessage: 'உங்கள் வாக்கு வெற்றிகரமாகப் பதிவு செய்யப்பட்டது!',
  manifestoLabel: 'தேர்தல் விஞ்ஞாபனம் (Manifesto)',
  resultsChartTitle: 'நேரடி தேர்தல் முடிவுகள் வரைபடம்',
  votesLabel: 'வாக்குகள்',
  gpaTitle: 'GPA கணிப்பான் (2ம் வருடம்)',
  gpaSubtitle: 'உங்கள் தனிப்பட்ட FIA 2ம் வருட பாடப் புள்ளிகள்',
  currentGpaLabel: 'தற்போதைய GPA',
  totalCreditsLabel: 'மொத்த Credits',
  addCourseButton: 'பாடம் சேர்',
  courseNameHint: 'Course Title',
  creditsLabel: 'Credits',
  gradeLabel: 'தரம் (Grade)',
  attendanceTitle: 'எனது வரவு கண்காணிப்பான் (80% இலக்கு)',
  attendanceSubtitle: 'பரீட்சைத் தகுதிக்கு குறைந்தது 80% வரவு அவசியம்',
  target80Label: '80% இலக்கு',
  eligibleLabel: 'தகுதி பெற்றது',
  belowTargetLabel: '80%-க்குக் கீழ்',
  attendedButton: '+1 கலந்து',
  missedButton: '+1 தவிர்ப்பு',
  directoryTitle: 'FIA 22/23 மாணவர் பட்டியல்',
  directorySubtitle: 'மாணவர்கள், பிரதிநிதிகள் & துறைப் பொறுப்பாளர்கள்',
  searchDirectoryHint: 'பெயர், பதிவு எண் அல்லது ஊர் மூலம் தேடுக...',
  adminLockTitle: 'முழு நிர்வாகப் பகுதி (Admin Panel)',
  adminLockSubtitle: 'அனைத்துத் தகவல்களையும் சேர்க்க, திருத்த (Edit) மற்றும் நீக்க (Delete) நிர்வாக PIN உள்ளிடவும்',
  enterPinLabel: '4 இலக்க நிர்வாக PIN',
  demoPinHint: 'சோதனை PIN: 2223',
  unlockButton: 'உள்நுழை',
  wrongPinError: 'தவறான PIN எண். மீண்டும் முயற்சிக்கவும் (PIN: 2223).',
  lockSessionButton: 'வெளியேறு',
  adminTabTimetableAlerts: 'அட்டவணை & அறிவிப்பு',
  adminTabLeadUpdates: 'பொறுப்பாளர்கள்',
  adminTabNotes: 'நோட்ஸ்',
  adminTabBaithulMaal: 'பைத்துல் மால்',
  adminTabElection: 'தேர்தல்',
  adminTabStudents: 'மாணவர்கள்',
  addAlertTitle: 'அறிவிப்பு சேர் / திருத்து',
  alertTitleTaLabel: 'தலைப்பு (தமிழ்)',
  alertTitleEnLabel: 'தலைப்பு (English)',
  alertBodyTaLabel: 'விபரம் (தமிழ்)',
  alertBodyEnLabel: 'விபரம் (English)',
  markUrgentLabel: 'அவசர அறிவிப்பாகக் குறி',
  publishAlertButton: 'அறிவிப்பு சேமி',
  addOfficialClassTitle: 'பீட வகுப்பு அட்டவணை சேர் / திருத்து',
  publishClassButton: 'வகுப்பு சேமி',
  postLeadUpdateTitle: 'பிரிவு அப்டேட் சேர் / திருத்து',
  leadNameLabel: 'பொறுப்பாளர் பெயர்',
  publishUpdateButton: 'அப்டேட் சேமி',
  addTransactionTitle: 'பைத்துல் மால் வரவு/செலவு சேர் / திருத்து',
  txTitleTaLabel: 'விபரம் (தமிழ்)',
  txTitleEnLabel: 'விபரம் (English)',
  amountLkrLabel: 'தொகை (LKR)',
  incomeOption: 'வரவு (Income)',
  expenseOption: 'செலவு (Expense)',
  recordTransactionButton: 'கணக்கில் சேமி',
  updateStudentDueTitle: 'மாணவர் தனிப்பட்ட நிலுவை நிர்வகிப்பு',
  recordPaymentButton: 'நிலுவையைச் சேமி',
  electionControlTitle: 'தேர்தல் கட்டுப்பாடுகள் & வேட்பாளர்கள்',
  toggleVotingStatus: 'வாக்குப்பதிவு நிலையை மாற்று',
  resetDemoVotes: 'மாதிரி வாக்குகளை மீட்டமை',
  actionSavedToast: 'தகவல் வெற்றிகரமாகச் சேமிக்கப்பட்டது!',
  editAction: 'திருத்து',
  addNewAction: 'புதிதாக சேர்',
  manageAlertsTitle: 'அறிவிப்புகள் மேலாண்மை',
  manageTimetableTitle: 'பீட நேர அட்டவணை மேலாண்மை',
  manageLeadsTitle: 'பிரிவுப் பொறுப்பாளர்கள் (Leads) மேலாண்மை',
  manageUpdatesTitle: 'பிரிவு அப்டேட்கள் மேலாண்மை',
  manageNotesTitle: 'பகிரப்பட்ட நோட்ஸ் மேலாண்மை',
  manageTransactionsTitle: 'பொது வரவு-செலவு மேலாண்மை',
  manageStudentDuesTitle: 'மாணவர் நிலுவைகள் (அனைத்து மாணவர்கள்)',
  manageCandidatesTitle: 'தேர்தல் வேட்பாளர்கள் மேலாண்மை',
  manageStudentsTitle: 'மாணவர் கணக்குகள் & PIN மேலாண்மை',
  hometownLabel: 'நகரம் (City)',
  phoneLabel: 'தொடர்பு இலக்கம் (Contact Number)',
  roleTitleEnLabel: 'பதவி (English)',
  roleTitleTaLabel: 'பதவி (தமிழ்)',
  manifestoTaLabel: 'தேர்தல் விஞ்ஞாபனம் (தமிழ்)',
  manifestoEnLabel: 'தேர்தல் விஞ்ஞாபனம் (English)',
  remarksTaLabel: 'குறிப்பு (தமிழ்)',
  remarksEnLabel: 'குறிப்பு (English)',
  resultsLockedTitle: 'தேர்தல் முடிவுகள் தற்காலிகமாகப் பூட்டப்பட்டுள்ளன',
  resultsLockedSubtitle: 'நிர்வாகம் நிர்ணயித்த குறிப்பிட்ட நேரத்திற்குப் பின்னரே மாணவர்களுக்கு தேர்தல் முடிவுகள் காட்டப்படும்.',
  resultsReleaseAtLabel: 'முடிவுகள் வெளியாகும் நேரம்:',
  committeeOnlyAccessNote: 'வெளியீட்டு நேரத்திற்கு முன்னதாக, நிர்வாகத்தால் நியமிக்கப்பட்ட 6 பேர் கொண்ட தேர்தல் குழு (Election Committee) மற்றும் Admin மட்டுமே முடிவுகளைப் பார்க்க முடியும்.',
  committeeEarlyAccessBadge: 'தேர்தல் குழு அணுகல்',
  adminEarlyAccessBadge: 'Admin அணுகல்',
  officialResultsReleasedBadge: 'அதிகாரப்பூர்வ வெளியீடு',
  appointedCommitteeListTitle: 'நியமிக்கப்பட்ட தேர்தல் குழு (6 உறுப்பினர்கள்)',
  committeeManagementTitle: 'தேர்தல் குழு நியமனம் (அதிகபட்சம் 6 பேர்)',
  committeeFullError: 'தேர்தல் குழுவில் அதிகபட்சம் 6 உறுப்பினர்கள் மட்டுமே இருக்க முடியும்!',
  appointCommitteeMemberTitle: 'தேர்தல் குழு உறுப்பினர் நியமனம்',
  resultsScheduleTitle: 'முடிவுகள் வெளியீட்டு நேரக் கட்டுப்பாடு',
  releaseNowButton: 'இப்போது வெளியிடு',
  schedulePlus1Hour: '+1 மணி',
  schedulePlus2Hours: '+2 மணி',
  customReleaseTimeButton: 'நேரம் அமை',
  customReleaseDialogTitle: 'வெளியீட்டுத் திகதி & நேரம் அமைக்கவும்',
  dateYmdLabel: 'திகதி (YYYY-MM-DD)',
  timeHmLabel: 'நேரம் 24h (HH:mm)',
  invalidDateTimeError: 'சரியான திகதி (YYYY-MM-DD) மற்றும் நேரம் (HH:mm) உள்ளிடவும்.',
  liveAdminResultsPreviewTitle: 'நேரடி தேர்தல் முடிவுகள் (Admin பார்வை)',
  emailLabel: 'மின்னஞ்சல் (Email)',
  enterPinOrAdminEmailLabel: 'Admin PIN அல்லது அங்கீகரிக்கப்பட்ட Admin Email',
  adminEmailHint: 'Admin Email: muaathahamed02@gmail.com • அல்லது PIN: 2223',
  wrongPinOrEmailError: 'தவறான PIN அல்லது அங்கீகரிக்கப்படாத Admin Email.',
  manageAdminEmailsTitle: 'அங்கீகரிக்கப்பட்ட Admin மின்னஞ்சல்கள்',
  addAdminEmailPlaceholder: 'புதிய Admin Email (உதா: user@gmail.com)',
  addAdminEmailButton: 'Admin சேர்',
  primaryAdminBadge: 'முதன்மை Admin',
  authorizedAdminUnlockBanner: 'அங்கீகரிக்கப்பட்ட Admin கணக்கு கண்டறியப்பட்டது:',
  instantAdminUnlockBtn: 'உடனடியாக Admin திறக்கவும்',
  adminTabBranding: 'லோகோ & தளம்',
  brandingSettingsTitle: 'லோகோ, பேனர் & தள விபரங்கள்',
  portalLogoLabel: 'தள லோகோ (Logo / Emblem)',
  portalHeroLabel: 'முகப்புப் பேனர் படம் (Hero Banner)',
  brandWordmarkLabel: 'மேல் தலைப்பு பெயர் (Brand Header)',
  universityNameEnLabel: 'பல்கலைக்கழகப் பெயர் (English)',
  universityNameTaLabel: 'பல்கலைக்கழகப் பெயர் (தமிழ்)',
  facultyNameEnLabel: 'பீடப் பெயர் (English)',
  facultyNameTaLabel: 'பீடப் பெயர் (தமிழ்)',
  batchBadgeEnLabel: 'தொகுதி Badge (English)',
  batchBadgeTaLabel: 'தொகுதி Badge (தமிழ்)',
  uploadImageButton: 'படம் பதிவேற்று',
  resetDefaultButton: 'பழையபடி மீட்டமை',
  imageUrlPlaceholder: 'அல்லது படத்தின் URL / path ஒட்டவும்...',
  candidatePhotoLabel: 'வேட்பாளர் புகைப்படம் (விருப்பமானால்)',
  googleSignInTitle: 'Google கணக்குடன் இணைக்கவும்',
  googleSignInSubtitle: 'மாணவர் பதிவுகள், Admin அனுமதிகள் மற்றும் நேரடித் தகவல்கள் அனைத்து தொலைபேசிகளிலும் ஒத்திசைக்க Google உள்நுழைவு அவசியம்.',
  googleSignInButton: 'Google மூலம் தொடரவும்',
  googleSignedInAsLabel: 'Google கணக்கு:',
  switchGoogleAccountButton: 'கணக்கு மாற்று',
  googleAuthRequiredError: 'முதலில் Google கணக்கு மூலம் உள்நுழையவும்.',
  googleAdminDetectedBanner: 'அங்கீகரிக்கப்பட்ட Google Admin கணக்கு:',
  googleAdminRequiredNotice: 'Admin மாற்றங்களை அனைத்து மாணவர்களுக்கும் சேமிக்க, அங்கீகரிக்கப்பட்ட Admin Google கணக்கில் உள்நுழையவும்.',
  autoMatchedProfileHint: 'உங்கள் Google மின்னஞ்சலுடன் இணைந்த மாணவர் கணக்கு கண்டறியப்பட்டது. PIN-ஐ உள்ளிட்டு நுழையவும்.',
  courseTitleLabel: 'Course Title',
  alertPhotoLabel: 'அறிவிப்புப் புகைப்படம் (Photo - விருப்பமானால்)',
  removePhotoButton: 'புகைப்படம் நீக்கு',
  pollsSectionTitle: 'மாணவர் வாக்கெடுப்பு (Polls)',
  managePollsTitle: 'வாக்கெடுப்புகள் (Polls) மேலாண்மை',
  addPollTitle: 'புதிய வாக்கெடுப்பு (Poll) சேர் / திருத்து',
  pollQuestionTaLabel: 'கேள்வி (தமிழ்)',
  pollQuestionEnLabel: 'கேள்வி (English)',
  pollOptionsLabel: 'விருப்பத் தெரிவுகள் (2–6)',
  addPollOptionBtn: '+ தெரிவு சேர்',
  pollOpenBadge: 'திறந்துள்ளது',
  pollClosedBadge: 'மூடப்பட்டது',
  pollVotedBadge: 'வாக்களிக்கப்பட்டது',
  totalPollVotesLabel: 'மொத்த வாக்குகள்',
  pollStatusToggleLabel: 'மாணவர்கள் வாக்களிக்க திறந்த நிலையில் வைத்திரு',
  gpaHomeSubtitle: 'பாடக் குறியீடு (IBM 22013) & Course Title சேர்த்து GPA கணக்கிடுங்கள்',
  openGpaCalculatorBtn: 'GPA கணிப்பான் திற',
  commandBoxTitle: 'Admin Command Box (AI உதவியாளர்)',
  commandBoxSubtitle: 'தமிழிலோ Tanglish-லோ ஆங்கிலத்திலோ கட்டளை இடுங்கள். App-ல் எங்கு, எப்படி Easy English-ல் சேமிக்க வேண்டும் எனக் கணித்து முதலில் உங்களுக்குக் காட்டும்; நீங்கள் "சரி" என்ற பிறகே அப்டேட் ஆகும்.',
  commandBoxPlaceholder: 'உதாரணம்: "நாளை காலை 9 மணிக்கு IBM 22013 Islamic Banking வகுப்பு Lecture Hall 02-இல் நடைபெறும் என அறிவிப்பு போடு" அல்லது "மாணவர் சுற்றுலாவுக்கு இடம் தேர்வு செய்ய Poll போடு"',
  commandBoxAnalyzeBtn: 'கணித்து Preview காட்டு',
  commandBoxAnalyzingBtn: 'கணிக்கிறது...',
  commandPreviewTitle: 'இதை நான் இவ்வாறு தான் அப்டேட் செய்யப் போகிறேன்',
  commandWhereLabel: 'எங்கு அப்டேட் செய்யப்படும்',
  commandHowLabel: 'எவ்வாறு செய்யப்படும்',
  commandReasoningLabel: 'கணிப்பு விளக்கம்',
  commandEasyEnglishLabel: 'Easy English வடிவம்',
  commandTamilLabel: 'தமிழ் வடிவம்',
  commandApproveBtn: 'சரி, அப்டேட் செய்',
  commandCancelBtn: 'ரத்து செய்',
  commandApprovedToast: 'உங்கள் அனுமதியுடன் App வெற்றிகரமாக அப்டேட் செய்யப்பட்டது!',
  commandErrorGeneric: 'கட்டளையைப் பகுப்பாய்வு செய்ய முடியவில்லை. மீண்டும் முயற்சிக்கவும்.',
  commandPhotoOptionalLabel: 'அறிவிப்புப் புகைப்படம் (தேவையெனில் இணைக்கலாம்)',
  homeQuickHubTitle: 'மாணவர் விரைவு அணுகல்',
  homeNotesCardDesc: 'பாடக் குறிப்புகள் & PDF',
  homeLeadsCardDesc: 'பிரிவுப் பொறுப்பாளர்கள்',
  homeFundCardDesc: 'Batch பொது இருப்பு',
  homeSwitchTrackBtn: 'பிரிவு மாற்று',
  homeMyTrackBtn: 'எனது பிரிவு',
  homeFilterTracksBtn: 'பிரிவு வடிகட்டி',
  homeElectionLiveNotice: 'மாணவர் ஒன்றியத் தேர்தல் வாக்கெடுப்பு திறந்துள்ளது — வாக்களிக்கத் தட்டவும்',
  homeViewPhotoLabel: 'படத்தை பெரிதாக்கிப் பார்',
  voiceAnnouncementLabel: 'அட்மின் குரல் பதிவு (Voice Message - விருப்பமானால்)',
  voiceRecordStartBtn: 'குரல் பதிவு செய்',
  voiceRecordStopBtn: 'நிறுத்து',
  voiceUploadBtn: 'ஆடியோ சேர்',
  voiceRemoveBtn: 'குரல் நீக்கு',
  voiceRecordingStatus: 'பதிவாகிறது...',
  voiceSizeTooLargeError: 'ஆடியோ கோப்பு 320 KB-க்கு குறைவாக இருக்க வேண்டும் (90 வினாடிகளுக்குள் பதிவு செய்யவும்).',
  voiceMicPermissionError: 'மைக்ரோஃபோன் அனுமதி கிடைக்கவில்லை அல்லது சாதனம் ஆதரிக்கவில்லை.',
  voicePlayerLabel: 'அட்மின் குரல் செய்தி',
  voiceDictateStartBtn: 'பேசி எழுது',
  voiceDictateListeningBtn: 'கேட்கிறது...',
  voiceQuickExampleLabel: 'குரல் அறிவிப்பு',
  homeStudentIdentityKicker: 'மாணவர் விபரம்',
  profilePhotoModalTitle: 'மாணவர் சுயவிவரப் படம் (Profile Picture)',
  profilePhotoHint: 'உங்கள் விருப்பப்படி புகைப்படம் சேர்க்கலாம், மாற்றலாம் அல்லது நீக்கலாம்.',
  uploadProfilePhotoBtn: 'புகைப்படம் சேர்',
  changeProfilePhotoBtn: 'புகைப்படம் மாற்று',
  removeProfilePhotoBtn: 'புகைப்படம் நீக்கு',
  optionalProfilePhotoLabel: 'சுயவிவரப் படம் (விருப்பமானால்)',
  profilePhotoSavedToast: 'உங்கள் சுயவிவரப் படம் சேமிக்கப்பட்டது!',
  profilePhotoRemovedToast: 'சுயவிவரப் படம் நீக்கப்பட்டது.',
  profilePhotoErrorToast: 'புகைப்படத்தைச் சேமிக்க முடியவில்லை. சிறிய படத்தைத் தேர்ந்தெடுத்து மீண்டும் முயற்சிக்கவும்.',
};

const englishStrings: AppStrings = {
  universityBanner: 'South Eastern University of Sri Lanka (SEUSL)',
  facultySubtitle: 'Faculty of Islamic Studies & Arabic Language (FIA)',
  batchBadge: '22/23 Batch • 2nd Year',
  navHome: 'Home',
  navLeads: 'Leads',
  navNotes: 'Notes',
  navBaithulMaal: 'Fund',
  navElection: 'Election',
  utilitiesTitle: 'Student Utilities',
  adminTitle: 'Admin Panel',
  allLabel: 'All',
  departmentLabel: 'Department',
  degreeTypeLabel: 'Degree Track',
  specialTrackLabel: 'Special Subject Track',
  selectedTrackLabel: 'Active Track',
  changeTrackFilter: 'Select your Department & Degree Track',
  pinnedAlertsTitle: 'Pinned Alerts & Urgent Updates',
  urgentTag: 'URGENT',
  noticeTag: 'NOTICE',
  todaysTimetableTitle: "Today's Smart Timetable",
  batchOfficialTab: 'Batch Official',
  myPersonalTab: 'My Personal',
  addPersonalSlot: 'Add Class / Slot',
  editSlot: 'Edit',
  deleteSlot: 'Delete',
  noClassesMessage: 'No official classes scheduled for this filter today.',
  personalEmptyHint: "Tap '+ Add Class / Slot' to build your personal study timetable saved to your account.",
  subjectCodeLabel: 'Subject Code (e.g. IBM 22013)',
  subjectNameLabel: 'Course Title',
  timeRangeLabel: 'Time',
  startTimeLabel: 'Start Time (e.g. 08:30 AM)',
  endTimeLabel: 'End Time (e.g. 10:30 AM)',
  lecturerLabel: 'Lecturer / Note',
  hallOrZoomLabel: 'Lecture Hall / Zoom Link',
  dayOfWeekLabel: 'Day (e.g. Today / Monday)',
  saveLabel: 'Save',
  cancelLabel: 'Cancel',
  closeLabel: 'Close',
  quickServicesTitle: 'Student Service',
  gpaCalculatorShort: 'GPA Calculator',
  attendanceShort: '80% Tracker',
  directoryShort: 'Directory',
  adminShort: 'Admin',
  studentSignInTitle: 'Student Account Sign In',
  studentSignInSubtitle: 'After Google Sign-In, new students must register with Name, Contact Number, Registration Number, City & a 4-digit PIN for Admin approval.',
  studentSignInTab: 'Sign In',
  studentSignUpTab: 'Enroll Student',
  studentPinLabel: '4-Digit PIN',
  studentLoginButton: 'Enter My Account',
  createAccountButton: 'Submit Enrollment for Approval',
  switchAccountLabel: 'Switch Account',
  signOutLabel: 'Sign Out',
  privateAccountNotice: 'Private Student Workspace: Personal dues, GPA, and personal timetable are visible only to you.',
  personalDuePrivacyNote: "Privacy Protected: Only your own Baithul Maal fee status is shown here. Other students' dues are hidden.",
  demoAccountsHint: '',
  invalidRegFormatError: 'Enter a valid Registration Number: SEU/IS/22/IC/000 (Islamic Studies) or SEU/IS/22/AL/000 (Arabic Language).',
  wrongStudentPinError: 'Incorrect 4-digit PIN. Please try again.',
  notRegisteredError: "Not enrolled or approved yet. Switch to 'Enroll Student' to submit your request for Admin approval.",
  welcomeStudentPrefix: 'Welcome,',
  enrollmentSubmittedTitle: 'Enrollment Request Submitted!',
  enrollmentSubmittedMessage: 'Your application is awaiting Admin verification. Once approved by Admin, you can Sign In using your Reg No and 4-digit PIN.',
  pendingApprovalError: 'Your enrollment request is still pending Admin approval. Please wait until Admin approves your account.',
  rejectedEnrollmentError: 'Your enrollment request was declined by Admin. Please contact FIA 22/23 Admin.',
  alreadyEnrolledError: 'This Registration Number is already approved. Please Sign In using your 4-digit PIN.',
  missingEnrollFieldsError: 'Please enter your Name, Contact Number, City, and an exact 4-digit PIN.',
  enrollInfoNotice: 'Batch Security: To prevent unauthorized outsiders, all new student enrollments require Admin approval before sign-in access is granted.',
  pendingEnrollmentsTitle: 'Pending Student Enrollments (Approval Required)',
  noPendingEnrollments: 'No pending enrollment requests right now.',
  approveStudentButton: 'Approve',
  rejectStudentButton: 'Reject',
  pendingBadge: 'PENDING',
  rejectedBadge: 'REJECTED',
  leadsHubTitle: 'Degree & Special Leads Hub',
  leadsHubSubtitle: '3 Appointed Student Leads & Key Guidelines per General and Special Track',
  appointedLeadsTitle: 'Appointed Track Leads (3 Leads)',
  threeLeadsBadge: '3 Leads',
  leadUpdatesTitle: 'Key Updates & Track Guidelines',
  noUpdatesForTrack: 'No key updates posted for this track yet.',
  postedByLabel: 'Posted by',
  contactLabel: 'Contact',
  notesHubTitle: 'Community Notes Sharing Hub',
  notesHubSubtitle: 'Peer-shared lecture notes, summaries & Drive/PDF links',
  searchNotesHint: 'Search by title or subject...',
  shareNoteButton: 'Share Note',
  shareNoteDialogTitle: 'Upload / Share Study Note',
  noteTitleLabel: 'Note Title',
  noteSubjectLabel: 'Subject / Module Name',
  noteTypeLabel: 'Format (PDF / Drive / Summary)',
  noteLinkOrDetailsLabel: 'Google Drive Link or Detailed Note Summary',
  authorNameLabel: 'Name',
  authorRegNoLabel: 'Registration Number',
  sharedByPrefix: 'Shared by:',
  openNoteDetails: 'View Note Details',
  noNotesFound: 'No notes match your search or track filter.',
  baithulMaalTitle: 'Baithul Maal & My Due',
  baithulMaalSubtitle: 'Your private fee balance & transparent public batch fund ledger',
  personalDueTitle: 'My Baithul Maal Due',
  enterRegNoHint: 'Reg No (e.g. SEU/IS/22/IC/000 or SEU/IS/22/AL/000)',
  checkDueButton: 'Check Due',
  amountToPayLabel: 'Your Pending Amount to Pay',
  paidAmountLabel: 'Paid So Far',
  totalFeeLabel: 'Total Batch Fee',
  clearedStatus: 'Fully Cleared',
  duePendingStatus: 'Payment Due',
  regNoNotFound: 'No Baithul Maal fee record assigned to your Registration Number yet.',
  tryDemoRegNos: 'Quick Demo Reg Nos:',
  publicBatchFundTitle: 'Public Batch Baithul Maal Fund',
  currentBalanceLabel: 'Current Balance',
  totalIncomeLabel: 'Total Income',
  totalExpensesLabel: 'Total Expenses',
  transactionLedgerTitle: 'Public Transaction Ledger',
  incomeTag: 'INCOME',
  expenseTag: 'EXPENSE',
  electionTitle: 'Union Election Hub',
  electionSubtitle: 'FIA 22/23 Student Union Election • Verified Account Voting',
  turnoutMeterTitle: 'Live Voter Turnout Meter',
  votesCastLabel: 'Votes Cast',
  votingScheduleTitle: 'Election Schedule',
  votingOpenBadge: 'POLLING OPEN',
  votingClosedBadge: 'POLLING CLOSED',
  regNoVerifyLabel: 'Verified Voter Account',
  verifyAndVoteHint: 'Your signed-in Registration Number can vote once per position.',
  castVoteButton: 'Vote',
  alreadyVotedMessage: 'You have already cast your ballot for this position!',
  invalidRegNoMessage: 'Enter a valid Registration Number (SEU/IS/22/IC/000 or SEU/IS/22/AL/000).',
  voteSuccessMessage: 'Your vote has been securely recorded!',
  manifestoLabel: 'Candidate Manifesto',
  resultsChartTitle: 'Live Election Results Chart',
  votesLabel: 'votes',
  gpaTitle: 'My GPA Calculator (2nd Year)',
  gpaSubtitle: 'Your private SEUSL FIA 2nd Year Credit & Grade Estimator',
  currentGpaLabel: 'Calculated GPA',
  totalCreditsLabel: 'Total Credits',
  addCourseButton: 'Add Course',
  courseNameHint: 'Course Title',
  creditsLabel: 'Credits',
  gradeLabel: 'Grade',
  attendanceTitle: 'My Attendance Tracker (80% Goal)',
  attendanceSubtitle: 'Maintain at least 80% attendance for exam eligibility',
  target80Label: '80% Target',
  eligibleLabel: 'Exam Eligible',
  belowTargetLabel: 'Below 80%',
  attendedButton: '+1 Present',
  missedButton: '+1 Absent',
  directoryTitle: 'FIA 22/23 Batch Directory',
  directorySubtitle: 'Students, Class Reps & Appointed Track Leads',
  searchDirectoryHint: 'Search by name, Reg No or hometown...',
  adminLockTitle: 'Full Admin Management Console',
  adminLockSubtitle: 'Enter PIN to Add, Edit, and Delete all Timetable, Alerts, Leads, Notes, Baithul Maal, Elections & Student Accounts',
  enterPinLabel: '4-Digit Admin PIN',
  demoPinHint: 'Demo PIN: 2223',
  unlockButton: 'Unlock Admin Console',
  wrongPinError: 'Invalid PIN. Please try again (Demo PIN: 2223).',
  lockSessionButton: 'Lock Panel',
  adminTabTimetableAlerts: 'Timetable & Alerts',
  adminTabLeadUpdates: 'Leads & Updates',
  adminTabNotes: 'Notes',
  adminTabBaithulMaal: 'Baithul Maal',
  adminTabElection: 'Election',
  adminTabStudents: 'Students',
  addAlertTitle: 'Add / Edit Pinned Alert',
  alertTitleTaLabel: 'Title (Tamil)',
  alertTitleEnLabel: 'Title (English)',
  alertBodyTaLabel: 'Message (Tamil)',
  alertBodyEnLabel: 'Message (English)',
  markUrgentLabel: 'Mark as Urgent Alert',
  publishAlertButton: 'Save Alert',
  addOfficialClassTitle: 'Add / Edit Official Batch Class',
  publishClassButton: 'Save Class',
  postLeadUpdateTitle: 'Add / Edit Track Guideline / Update',
  leadNameLabel: 'Lead Name',
  publishUpdateButton: 'Save Update',
  addTransactionTitle: 'Add / Edit Public Ledger Entry',
  txTitleTaLabel: 'Description (Tamil)',
  txTitleEnLabel: 'Description (English)',
  amountLkrLabel: 'Amount (LKR)',
  incomeOption: 'Income',
  expenseOption: 'Expense',
  recordTransactionButton: 'Save Entry',
  updateStudentDueTitle: 'Manage Student Personal Dues',
  recordPaymentButton: 'Save Student Due',
  electionControlTitle: 'Election Controls & Candidates',
  toggleVotingStatus: 'Toggle Polling Open / Closed',
  resetDemoVotes: 'Reset Demo Ballots',
  actionSavedToast: 'Saved successfully!',
  editAction: 'Edit',
  addNewAction: 'Add New',
  manageAlertsTitle: 'Manage Pinned Alerts',
  manageTimetableTitle: 'Manage Official Timetable',
  manageLeadsTitle: 'Manage Appointed Leads',
  manageUpdatesTitle: 'Manage Track Updates',
  manageNotesTitle: 'Moderate Shared Notes',
  manageTransactionsTitle: 'Manage Public Ledger',
  manageStudentDuesTitle: 'All Student Personal Dues (Admin Only)',
  manageCandidatesTitle: 'Manage Election Candidates',
  manageStudentsTitle: 'Manage Student Accounts & PINs',
  hometownLabel: 'City',
  phoneLabel: 'Contact Number',
  roleTitleEnLabel: 'Role (English)',
  roleTitleTaLabel: 'Role (Tamil)',
  manifestoTaLabel: 'Manifesto (Tamil)',
  manifestoEnLabel: 'Manifesto (English)',
  remarksTaLabel: 'Remarks (Tamil)',
  remarksEnLabel: 'Remarks (English)',
  resultsLockedTitle: 'Election Results Are Scheduled & Locked',
  resultsLockedSubtitle: 'Official voting results will become visible to students only after the scheduled release time set by Admin.',
  resultsReleaseAtLabel: 'Scheduled Release Time:',
  committeeOnlyAccessNote: 'Before the release time, only the 6-member Admin-appointed Election Committee and Admin can view live vote tallies.',
  committeeEarlyAccessBadge: 'Committee Access',
  adminEarlyAccessBadge: 'Admin Access',
  officialResultsReleasedBadge: 'Official Release',
  appointedCommitteeListTitle: 'Appointed Election Committee (6 Members)',
  committeeManagementTitle: 'Election Committee (Max 6 Members)',
  committeeFullError: 'Election Committee is limited to 6 members maximum!',
  appointCommitteeMemberTitle: 'Appoint Election Committee Member',
  resultsScheduleTitle: 'Results Release Schedule Control',
  releaseNowButton: 'Release Now',
  schedulePlus1Hour: '+1 Hr',
  schedulePlus2Hours: '+2 Hr',
  customReleaseTimeButton: 'Custom',
  customReleaseDialogTitle: 'Set Results Release Date & Time',
  dateYmdLabel: 'Date (YYYY-MM-DD)',
  timeHmLabel: '24h Time (HH:mm)',
  invalidDateTimeError: 'Enter valid Date (YYYY-MM-DD) and 24h Time (HH:mm).',
  liveAdminResultsPreviewTitle: 'Live Election Results (Admin View)',
  emailLabel: 'Email Address',
  enterPinOrAdminEmailLabel: 'Admin PIN or Authorized Admin Email',
  adminEmailHint: 'Admin Email: muaathahamed02@gmail.com • or PIN: 2223',
  wrongPinOrEmailError: 'Invalid PIN or unauthorized Admin Email.',
  manageAdminEmailsTitle: 'Authorized Admin Emails',
  addAdminEmailPlaceholder: 'Add Admin Email (e.g. user@gmail.com)',
  addAdminEmailButton: 'Add Admin',
  primaryAdminBadge: 'Primary Admin',
  authorizedAdminUnlockBanner: 'Authorized Admin account detected:',
  instantAdminUnlockBtn: 'Unlock Admin Console',
  adminTabBranding: 'Logo & Portal',
  brandingSettingsTitle: 'Logo, Banner & Portal Branding',
  portalLogoLabel: 'Portal Logo / Emblem',
  portalHeroLabel: 'Hero Banner Image',
  brandWordmarkLabel: 'Header Brand Title',
  universityNameEnLabel: 'University Banner (English)',
  universityNameTaLabel: 'University Banner (Tamil)',
  facultyNameEnLabel: 'Faculty Title (English)',
  facultyNameTaLabel: 'Faculty Title (Tamil)',
  batchBadgeEnLabel: 'Batch Badge (English)',
  batchBadgeTaLabel: 'Batch Badge (Tamil)',
  uploadImageButton: 'Upload Image',
  resetDefaultButton: 'Reset Default',
  imageUrlPlaceholder: 'Or paste image URL / path...',
  candidatePhotoLabel: 'Candidate Photo (Optional)',
  googleSignInTitle: 'Connect with Google Account',
  googleSignInSubtitle: 'Verified Google Sign-In syncs enrollments, Admin approvals, and live updates across all student phones.',
  googleSignInButton: 'Continue with Google',
  googleSignedInAsLabel: 'Signed in with Google:',
  switchGoogleAccountButton: 'Switch Google',
  googleAuthRequiredError: 'Please sign in with Google first.',
  googleAdminDetectedBanner: 'Verified Google Admin account:',
  googleAdminRequiredNotice: 'To publish live changes across all devices, please sign in with an authorized Admin Google account.',
  autoMatchedProfileHint: 'Matching student profile found for your Google account. Enter your 4-digit PIN to continue.',
  courseTitleLabel: 'Course Title',
  alertPhotoLabel: 'Announcement Photo (Optional)',
  removePhotoButton: 'Remove Photo',
  pollsSectionTitle: 'Batch Polls',
  managePollsTitle: 'Manage Batch Polls',
  addPollTitle: 'Add / Edit Batch Poll',
  pollQuestionTaLabel: 'Question (Tamil)',
  pollQuestionEnLabel: 'Question (English)',
  pollOptionsLabel: 'Poll Options (2–6)',
  addPollOptionBtn: '+ Add Option',
  pollOpenBadge: 'OPEN',
  pollClosedBadge: 'CLOSED',
  pollVotedBadge: 'Voted',
  totalPollVotesLabel: 'Total votes',
  pollStatusToggleLabel: 'Keep poll open for student voting',
  gpaHomeSubtitle: 'Track Subject Code (IBM 22013), Course Title & live GPA',
  openGpaCalculatorBtn: 'Open GPA Calculator',
  commandBoxTitle: 'Admin Command Box',
  commandBoxSubtitle: 'Describe any update in Tamil, Tanglish, or English. It decides where and how to update the app, drafts clear Easy English, and shows you a preview to approve first.',
  commandBoxPlaceholder: 'Example: "Post an urgent notice that IBM 22013 lecture tomorrow at 9 AM moved to Hall 02" or "Create a poll for batch trip destination"',
  commandBoxAnalyzeBtn: 'Analyze & Preview',
  commandBoxAnalyzingBtn: 'Analyzing...',
  commandPreviewTitle: 'Planned Update Preview',
  commandWhereLabel: 'Where it will update',
  commandHowLabel: 'How it will update',
  commandReasoningLabel: 'Analysis Note',
  commandEasyEnglishLabel: 'Easy English Version',
  commandTamilLabel: 'Tamil Version',
  commandApproveBtn: 'Approve & Update',
  commandCancelBtn: 'Cancel',
  commandApprovedToast: 'Approved and updated live across the portal!',
  commandErrorGeneric: 'Could not analyze that command right now. Please try again.',
  commandPhotoOptionalLabel: 'Optional Announcement Photo',
  homeQuickHubTitle: 'Quick Student Access',
  homeNotesCardDesc: 'Study notes & PDFs',
  homeLeadsCardDesc: 'Track coordinators',
  homeFundCardDesc: 'Batch public fund',
  homeSwitchTrackBtn: 'Change Track',
  homeMyTrackBtn: 'My Track',
  homeFilterTracksBtn: 'Filter Tracks',
  homeElectionLiveNotice: 'Student Union Election is open — tap to cast your vote',
  homeViewPhotoLabel: 'View Full Photo',
  voiceAnnouncementLabel: 'Admin Voice Message (Optional)',
  voiceRecordStartBtn: 'Record Voice',
  voiceRecordStopBtn: 'Stop',
  voiceUploadBtn: 'Upload Audio',
  voiceRemoveBtn: 'Remove Voice',
  voiceRecordingStatus: 'Recording...',
  voiceSizeTooLargeError: 'Audio file must be under 320 KB (keep recordings under 90 seconds).',
  voiceMicPermissionError: 'Microphone permission denied or unavailable on this browser.',
  voicePlayerLabel: 'Admin Voice Message',
  voiceDictateStartBtn: 'Voice Input',
  voiceDictateListeningBtn: 'Listening...',
  voiceQuickExampleLabel: 'Voice Notice',
  homeStudentIdentityKicker: 'Student Profile',
  profilePhotoModalTitle: 'Student Profile Picture',
  profilePhotoHint: 'Optionally upload, change, or remove your profile picture anytime.',
  uploadProfilePhotoBtn: 'Upload Photo',
  changeProfilePhotoBtn: 'Change Photo',
  removeProfilePhotoBtn: 'Remove Photo',
  optionalProfilePhotoLabel: 'Profile Picture (Optional)',
  profilePhotoSavedToast: 'Your profile picture has been saved!',
  profilePhotoRemovedToast: 'Profile picture removed.',
  profilePhotoErrorToast: 'Could not save profile picture. Please try a smaller image.',
};

export function getStrings(lang: AppLanguage): AppStrings {
  return lang === 'ta' ? tamilStrings : englishStrings;
}
