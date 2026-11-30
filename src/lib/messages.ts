import type { Locale } from "./locale";

/**
 * UI copy per language. English is the source of truth; the Spanish (es) and
 * Brazilian-Portuguese (pt-BR) strings are first drafts — have native speakers
 * in the family review them before launch. Interpolated strings carry
 * {placeholder} tokens; fill them with interpolate().
 */
export type Messages = {
  brandName: string;
  tagline: string;
  landingLede: string;
  feature1: string;
  feature2: string;
  feature3: string;
  inAppHint: string;
  inAppOpenTitle: string;
  inAppHintIos: string;
  inAppHintAndroid: string;
  continueCta: string;
  noPasswords: string;
  finishSetup: string;
  setupHint: string;
  authinAppBrowserNotice: string;
  authnotFoundTitle: string;
  authnotFoundBody: string;
  authgoToMyFamily: string;
  authhome: string;
  homeKindTrip: string;
  homeKindOuting: string;
  homeKindMeal: string;
  homeKindParty: string;
  homeKindEvent: string;
  homeRoundsOpen: string;
  homeGatheringIdeas: string;
  homeDecisionsWaiting: string;
  homeAllSettled: string;
  homeGreeting: string;
  homePeopleLink: string;
  homeNeedsYouLabel: string;
  homeOpenCount: string;
  homeNothingWaiting: string;
  homeReasonTie: string;
  homeReasonNoQuorum: string;
  homeReasonNothing: string;
  homeOnYouPill: string;
  homeSortItOut: string;
  homeIdeasWanted: string;
  homePickUpTo: string;
  homeAlsoFor: string;
  homeVotedCount: string;
  homeAddedIdeasCount: string;
  homeAddIdea: string;
  homeVote: string;
  homeSoloTitle: string;
  homeSoloBody: string;
  homeShareTitle: string;
  homeShareText: string;
  homeEventsLabel: string;
  homeSeePast: string;
  homeNoEventsTitle: string;
  homeNoEventsBody: string;
  homeDecidedCount: string;
  homeNoDecisions: string;
  homePastLabel: string;
  homeNewEventAria: string;
  homeAlsoVoteFor: string;
  homeErrorTitle: string;
  homeErrorBody: string;
  homeErrorReference: string;
  homeErrorTryAgain: string;
  homeErrorHome: string;
  eventsKindTrip: string;
  eventsKindOuting: string;
  eventsKindMeal: string;
  eventsKindParty: string;
  eventsKindOther: string;
  eventsBackHome: string;
  eventsNewTitle: string;
  eventsNewSubtitle: string;
  eventsFieldWhatIsIt: string;
  eventsTitlePlaceholder: string;
  eventsFieldKind: string;
  eventsFieldStarts: string;
  eventsStartsHintNew: string;
  eventsFieldEnds: string;
  eventsCreatePending: string;
  eventsCreateSubmit: string;
  eventsSummaryDecidedFallback: string;
  eventsShareHelpDecide: string;
  eventsSummarySetAside: string;
  eventsSummaryGatheringIdeas: string;
  eventsSummaryWaitingOrganizer: string;
  eventsSummarySeeItAll: string;
  eventsCopySummaryLabel: string;
  eventsEdit: string;
  eventsShareTitle: string;
  eventsDatesOpen: string;
  eventsDecidedOfTotal: string;
  eventsDecidedSoFar: string;
  eventsNothingSettled: string;
  eventsWhenLabel: string;
  eventsNightCount: string;
  eventsDecisionsInOrder: string;
  eventsDecisionsHeading: string;
  eventsVotedCount: string;
  eventsNotYouYet: string;
  eventsChange: string;
  eventsVote: string;
  eventsDecidedFallbackCap: string;
  eventsSetAsideCap: string;
  eventsGatheringIdeasCap: string;
  eventsIdeaCount: string;
  eventsSoFar: string;
  eventsWaitingOrganizerCap: string;
  eventsNotSettled: string;
  eventsSeeIdeas: string;
  eventsAddIdea: string;
  eventsReorderDecisions: string;
  eventsMoveUp: string;
  eventsMoveDown: string;
  eventsAddDecision: string;
  eventsEventStatusReopen: string;
  eventsHowWeGotHere: string;
  eventsSeeAll: string;
  eventsMarkDone: string;
  eventsReopenEvent: string;
  eventsEditTitle: string;
  eventsFieldName: string;
  eventsStartsHintEdit: string;
  eventsSaveChanges: string;
  eventsDeleteTitle: string;
  eventsDeleteWarning: string;
  eventsDeleteConfirm: string;
  eventsDeleteSubmit: string;
  eventsLogEntryCount: string;
  eventsLogNewestFirst: string;
  newDecisionHeading: string;
  decisionstepTiebreak: string;
  decisionpillWinner: string;
  decisionpillToFinal: string;
  decisionvotesFrom: string;
  decisionvoteCount: string;
  decisionpersonCount: string;
  decisionpicksUpToEach: string;
  decisionskippedCount: string;
  decisionskippedNames: string;
  decisionprivateVotesNote: string;
  decisionvoterLeft: string;
  decisionviaCaster: string;
  decisioncasterFallback: string;
  decisioneventClosedNote: string;
  decisiondecidedOn: string;
  decisioneventDatesSet: string;
  decisioncopyForMessenger: string;
  decisioncopyDecidedLine: string;
  decisionreopenChangedMinds: string;
  decisionsetAsideNote: string;
  decisionbringItBack: string;
  decisiondeleteForGood: string;
  decisiondeleteConfirmVotes: string;
  decisiondeleteDecision: string;
  decisionideasSoFar: string;
  decisionideaCount: string;
  decisionnoIdeasYet: string;
  decisionsomeoneFallback: string;
  decisionpersonsIdea: string;
  decisionanonymousIdea: string;
  decisiongotAllIdeas: string;
  decisionideasCloseHint: string;
  decisionstartTheFinal: string;
  decisionstartTheShortlist: string;
  decisionsuggestDates: string;
  decisionaddDateRange: string;
  decisionariaStart: string;
  decisionariaEnd: string;
  decisionaddAnIdea: string;
  decisionaddAnOption: string;
  decisionlongTextPlaceholder: string;
  decisiontitlePlaceholder: string;
  decisionwhyPlaceholder: string;
  decisionsuggestAnonymously: string;
  decisionaddButton: string;
  decisionorganizerCollectingIdeas: string;
  decisionstatusVotedHidden: string;
  decisionstatusVoted: string;
  decisionstatusSkipped: string;
  decisionstatusNotYet: string;
  decisionyourVote: string;
  decisionvotingFor: string;
  decisionvotedOfTotal: string;
  decisionwaitingOn: string;
  decisionideasCloseNote: string;
  decisionchangeMindNote: string;
  decisioncopyAddIdeas: string;
  decisioncopyVote: string;
  decisioncopyStillWaiting: string;
  nudgeStillWaiting: string;
  nudgePersonLink: string;
  nudgeOpenInBrowser: string;
  decisiontieHeading: string;
  decisiontieEndedLevel: string;
  decisiontiedJoinAnd: string;
  decisiontieOrganizerHint: string;
  decisiontieMemberHint: string;
  decisiontiebreakRound: string;
  decisionjustTake: string;
  decisionnotEnoughVotes: string;
  decisiontimeRanOut: string;
  decisionnoQuorumOrganizerHint: string;
  decisionnoQuorumMemberHint: string;
  decisiongiveMoreTime: string;
  decisiongoWith: string;
  decisionsetAside: string;
  decisionnothingToVote: string;
  decisionnoIdeasCameIn: string;
  decisionclosedNoResult: string;
  decisionreopenOrSetAsideHint: string;
  decisionorganizerCanReopen: string;
  decisionreopenLastRound: string;
  decisionhowItWent: string;
  decisionearlierRounds: string;
  decisionroundClosed: string;
  decisioncloseEveryoneVoted: string;
  decisioncloseDeadline: string;
  decisioncloseNoQuorum: string;
  decisioncloseByOrganizer: string;
  decisionideasCameIn: string;
  decisionshowMyHand: string;
  decisionshowHand: string;
  decisionorganizerLabel: string;
  decisioncloseRoundNow: string;
  decisionreopenRoundN: string;
  decisionrenameLabel: string;
  decisionsaveTitle: string;
  decisionremoveOptionLabel: string;
  decisionremove: string;
  decisionfixOptionLabel: string;
  decisionariaTitle: string;
  decisionnotePlaceholder: string;
  decisionsaveOption: string;
  decisionjustCallIt: string;
  decisiondecide: string;
  decisionsetThisAside: string;
  decisiondeleteThisDots: string;
  decisiondeleteConfirmAll: string;
  decisionorganizerFooter: string;
  decisionpillAskedAnonymously: string;
  familybackHome: string;
  familyintroSubtitle: string;
  familyinviteLinkLabel: string;
  familyshareTitle: string;
  familyshareText: string;
  familyinviteJoinNote: string;
  familyrotateInvite: string;
  familymembersHeading: string;
  familyseatCount: string;
  familyyouSuffix: string;
  familyroleOrganizer: string;
  familyroleProxyDesc: string;
  familyroleMember: string;
  familymakeOrganizer: string;
  familymakeMember: string;
  familyremove: string;
  familyproxyPill: string;
  familyrenameToggle: string;
  familynameFieldAria: string;
  familysaveMember: string;
  familyvotePrivacyToggle: string;
  familyprivacyStatusMineHidden: string;
  familyprivacyStatusMineShown: string;
  familyprivacyStatusOtherHidden: string;
  familyprivacyStatusOtherShown: string;
  familyprivacyExplain: string;
  familyprivacyToggleMineShow: string;
  familyprivacyToggleMineHide: string;
  familyprivacyToggleOtherShow: string;
  familyprivacyToggleOtherHide: string;
  familyproxyManagerToggle: string;
  familyhandToAria: string;
  familyhandOver: string;
  familyaddProxyLabel: string;
  familyaddProxyHint: string;
  familyaddProxyPlaceholder: string;
  familyaddSeat: string;
  familynonOrganizerNote: string;
  familyleave: string;
  familyrenameFamilyLabel: string;
  familysaveName: string;
  familydeleteToggle: string;
  familydeleteConfirm: string;
  familydeleteButton: string;
  familynewTitle: string;
  familynewSubtitle: string;
  familynameFieldLabel: string;
  familynamePlaceholder: string;
  familystartButton: string;
  familyjoinCodeLabel: string;
  familyjoinCodeHint: string;
  familyjoinCodePlaceholder: string;
  familyjoinButton: string;
  pubMetaInviteTitle: string;
  pubMetaJoinFamilyTitle: string;
  pubMetaInviteBrandTitle: string;
  pubMetaJoinDescription: string;
  pubMetaInviteInvalidDescription: string;
  pubInvalidTitle: string;
  pubInvalidBody: string;
  pubGoToYourFamily: string;
  pubHome: string;
  pubInvitedToJoin: string;
  pubPeopleIn: string;
  pubInAppBrowserHint: string;
  pubContinueSocial: string;
  pubImNewHere: string;
  pubNoPasswords: string;
  pubJoiningPending: string;
  pubJoinAsName: string;
  pubMetaSummaryTitle: string;
  pubMetaDecidedCount: string;
  pubMetaOpenCount: string;
  pubMetaDecidedTitle: string;
  pubLinkDead: string;
  pubUpdatedTime: string;
  pubDecidedHeading: string;
  pubReadOnlyLink: string;
  pubDatesTBD: string;
  pubPeopleCount: string;
  pubNightsCount: string;
  pubNoDecisions: string;
  pubSetAside: string;
  pubGatheringIdeas: string;
  pubWaitingOrganizer: string;
  pubOnlyFamilyVotes: string;
  pubDecidedToGo: string;
  pubOpenAndVote: string;
  pubJoinToVote: string;
  pubHowWeGotHere: string;
  cmppickOne: string;
  cmppickUpTo: string;
  cmpchangeVote: string;
  cmpcastVote: string;
  cmpshowMore: string;
  cmpshowLess: string;
  cmphideVote: string;
  cmphideVoteHint: string;
  cmpskipDone: string;
  cmpskip: string;
  cmptonight: string;
  cmponeDay: string;
  cmpthreeDays: string;
  cmponeWeek: string;
  cmpround1Closes: string;
  cmptonightHint: string;
  cmpdeadlineHint: string;
  cmpformatHintText: string;
  cmpformatHintLongText: string;
  cmpformatHintDate: string;
  cmpplanBodyQuick: string;
  cmpplanBodyShortlist: string;
  cmpplanBodyIdeas: string;
  cmpcountHintIdeas: string;
  cmpcountHintExactly: string;
  cmpcountHintAtLeast: string;
  cmpcountHintPicks: string;
  cmptwoOptions: string;
  cmpoptionYes: string;
  cmpoptionNo: string;
  cmpyesNo: string;
  cmpoptionsOnePerLine: string;
  cmpoptionsPlaceholderText: string;
  cmpoptionsAParagraphEach: string;
  cmpoptionPlaceholderLong: string;
  cmpdateRangesToChoose: string;
  cmpdateRangeStart: string;
  cmpdateRangeEnd: string;
  cmpoptionN: string;
  cmpwhatDeciding: string;
  cmptitlePlaceholder: string;
  cmpsectionFormat: string;
  cmpsectionType: string;
  cmptypeHintAb: string;
  cmptypeHintSingle: string;
  cmptypeHintMulti: string;
  cmpeachPersonPicks: string;
  cmponeRoundAb: string;
  cmpsectionRounds: string;
  cmptoggleAddIdeasTitle: string;
  cmptoggleAddIdeasBody: string;
  cmptoggleWinnerDatesTitle: string;
  cmptoggleWinnerDatesBody: string;
  cmptoggleAnonTitle: string;
  cmptoggleAnonBody: string;
  cmpstartingPending: string;
  cmpstartRound1Ideas: string;
  cmpstartRound1: string;
  cmpcopyForMessenger: string;
  cmpcopied: string;
  cmptextToCopy: string;
  cmpcopyLink: string;
  cmpcopyThisLinkPrompt: string;
  cmplinkCopiedPaste: string;
  cmpshare: string;
  uibackLabel: string;
  fmtclosingNow: string;
  fmtclosesInMinutes: string;
  fmtclosesInHours: string;
  fmtclosesAt: string;
  fmtclosesInDays: string;
  fmtjustNow: string;
  fmtMinutesAgo: string;
  fmtHoursAgo: string;
  fmtDaysAgo: string;
  fmtnightsCount: string;
  fmtdateRangeTitle: string;
  errFamnameFamilyRequired: string;
  errFaminviteCodeInvalid: string;
  errFaminviteLinkExpired: string;
  errFamorganizerOnlyAddSeat: string;
  errFamnamePersonRequired: string;
  errFamduplicateNameAddInitial: string;
  errFamproxyLimitReached: string;
  errFamnotProxySeat: string;
  errFamremoveSeatNotAllowed: string;
  errFamorganizerOnlyRemovePeople: string;
  errFampersonNotInFamily: string;
  errFamcannotRemoveSelf: string;
  errFamcannotRemoveOrganizer: string;
  errFamorganizerOnlyGeneric: string;
  errFamorganizerNeedsAccount: string;
  errFamorganizerOnlyChangeInvite: string;
  errFammakeOrganizerBeforeLeaving: string;
  errFamnotAnOrganizer: string;
  errFamneedOneOrganizerDemote: string;
  errFamorganizerOnlyMoveSeat: string;
  errFamhandToOrganizer: string;
  errFamorganizerOnlyDeleteFamily: string;
  errFamconfirmDeleteRequired: string;
  errFamrenameNotAllowed: string;
  errFamduplicateName: string;
  errFamprivacyNotAllowed: string;
  errDecEventClosedAddDecisions: string;
  errDecTitleRequired: string;
  errDecDeadlineInvalid: string;
  errDecAbJustTwo: string;
  errDecTooManyOptions: string;
  errDecDateInvalid: string;
  errDecEndBeforeStart: string;
  errDecPickDatesFirst: string;
  errDecTypeIdeaFirst: string;
  errDecDecisionClosed: string;
  errDecEventClosed: string;
  errDecAbKeepsTwoOptions: string;
  errDecNoRoundOpenNow: string;
  errDecNoAddDuringFinal: string;
  errDecOnlyOrganizerAddShortlist: string;
  errDecOrganizerCollectingIdeas: string;
  errDecIdeaAlreadyListed: string;
  errDecAlreadySettled: string;
  errDecCantVoteFromSeat: string;
  errDecCantActFromSeat: string;
  errDecNoVoteIdeasRound: string;
  errDecPickOneOrSkip: string;
  errDecRoundJustClosed: string;
  errDecOptionNoLongerRunning: string;
  errDecPickOne: string;
  errDecPickUpTo: string;
  errDecOnlyOrganizerOrAsker: string;
  errDecNoRoundOpen: string;
  errDecNoRoundToExtend: string;
  errDecNothingToReopen: string;
  errDecOnlyLastClosedReopen: string;
  errDecAlreadySettledReopen: string;
  errDecOptionNotRunning: string;
  errDecNoTieToBreak: string;
  errDecAbKeepsTwoFixInstead: string;
  errDecRemoveOnlyWhileOpen: string;
  errDecNoRemoveDuringFinal: string;
  errDecGiveTitle: string;
  errDecTickToDelete: string;
  errDecNotSetAside: string;
  errDecNoRoundToBringBack: string;
  errDecGiveOptionTitle: string;
  errDecOptionNotHere: string;
  errDecOptionNameTaken: string;
  errDecShowHandAfterClose: string;
  errDecNotYourSeat: string;
  errDecNounOptions: string;
  errDecNounDateRanges: string;
  errDecAbNeedsTwo: string;
  errDecShortlistNeedsMin: string;
  errDecMultiNeedsMin: string;
  errDecQuickNeedsMin: string;
  errDecOnePerLine: string;
  errDecActorSomeone: string;
  errDecQuickVoteLabel: string;
  errDecRoundsCount: string;
  errDecLogOpened: string;
  errDecLogSuggested: string;
  errDecLogProxyVoted: string;
  errDecLogExtended: string;
  errDecLogReopened: string;
  errDecReopenClearedOutcome: string;
  errDecReopenVotesAgain: string;
  errDecLogDecided: string;
  errDecLogTiebreak: string;
  errDecAndJoiner: string;
  errDecAnOption: string;
  errDecLogSetAside: string;
  errDecLogRemoved: string;
  errDecLogRenamed: string;
  errDecLogOptionChanged: string;
  errDecLogBroughtBack: string;
  errDecEventNameRequired: string;
  errDecEventDateInvalid: string;
  errDecEventEndBeforeStart: string;
  errDecEventGone: string;
  errDecOnlyOrganizerChange: string;
  errDecOnlyOrganizerEdit: string;
  errDecOnlyOrganizerDeleteEvent: string;
  errDecTickToDeleteEvent: string;
  errDecLogEventStarted: string;
  errDecLogEventUpdated: string;
  errDecChangeRenamedTo: string;
  errDecChangeSetDates: string;
  errDecDateToRange: string;
  errDecChangeClearedDates: string;

  // engine + format labels
  enginePlanQuick: string;
  enginePlanShortlistFinal: string;
  enginePlanIdeasShortlistFinal: string;
  engineFormatText: string;
  engineFormatLongText: string;
  engineFormatDate: string;
  engineVoteTypeAb: string;
  engineVoteTypeSingle: string;
  engineVoteTypeMulti: string;
  engineRoundIdeas: string;
  engineRoundShortlist: string;
  engineRoundFinal: string;
  engineRoundTiebreak: string;
  engineRoundQuickVote: string;
  engineRoundNofM: string;
  engineInstructionIdeas: string;
  engineInstructionPickOne: string;
  engineInstructionPickUpTo: string;
  engineInstructionShortlist: string;
  engineInstructionFinal: string;
  fmtClosingNow: string;
  fmtClosesInMin: string;
  fmtClosesInHours: string;
  fmtClosesInDays: string;
  fmtClosesWhen: string;
  fmtDeadlineInMin: string;
  fmtDeadlineInHours: string;
  fmtJustNow: string;
  fmtMinAgo: string;
  fmtNightSingular: string;
  fmtNightPlural: string;
  mgroupYourGroups: string;
  mgroupGroupLabel: string;
  mgroupManagePeople: string;
  mgroupNewOrJoin: string;
  familyAddFromOtherGroups: string;
  familyAddFromOtherGroupsHint: string;
  familyInGroups: string;
  familyAddPersonButton: string;
  familyAddGroupTitle: string;
  familyAddGroupSubtitle: string;
  familyCreateGroupButton: string;
  errFamGroupGone: string;
  errFamNotInGroup: string;
  errFamOrganizerOnlyAddPeople: string;
  errFamAlreadyHere: string;
  errFamShareGroupToAdd: string;
  errFamPersonUnreachable: string;
  errFamOrganizerOnlyRenameGroup: string;

  // Feedback → GitHub
  feedbackEntryLink: string;
  feedbackBackHome: string;
  feedbackTitle: string;
  feedbackSubtitle: string;
  feedbackKindLabel: string;
  feedbackKindBug: string;
  feedbackKindIdea: string;
  feedbackKindOther: string;
  feedbackMessageLabel: string;
  feedbackMessagePlaceholder: string;
  feedbackPrivacyNote: string;
  feedbackSubmit: string;
  feedbackSubmitPending: string;
  feedbackSentTitle: string;
  feedbackSentBody: string;
  feedbackSendAnother: string;
  feedbackReviewLinkOwner: string;
  feedbackReviewTitle: string;
  feedbackReviewSubtitle: string;
  feedbackReviewEmpty: string;
  feedbackReviewNotConnected: string;
  feedbackReviewFrom: string;
  feedbackReviewInternal: string;
  feedbackReviewEditHint: string;
  feedbackReviewApprove: string;
  feedbackReviewApprovePending: string;
  feedbackReviewReject: string;
  feedbackReviewPostedBanner: string;
  feedbackReviewRejectedBanner: string;
  feedbackReviewFailedNote: string;
  feedbackReviewRecentLabel: string;
  feedbackReviewPostedPill: string;
  feedbackReviewRejectedPill: string;
  feedbackReviewViewIssue: string;
  errFeedbackTooShort: string;
  errFeedbackTooMany: string;
  errFeedbackGone: string;
  errFeedbackNotConnected: string;
  errFeedbackPostFailed: string;
  // batch 1: the record, nudges, trail, stale events, dates grid
  homeCopyNudge: string;
  homeDecidedLink: string;
  decidedTitle: string;
  decidedEmpty: string;
  decidedInEvent: string;
  trailWon: string;
  eventsQuietTitle: string;
  eventsQuietBody: string;
  decisionGridTitle: string;

  // batch 2: ask again, duplicate event, undo, rotate link, hand-off
  errDecLogAskedAgain: string;
  errDecLogEventStartedFrom: string;
  eventsCopyTitle: string;
  decisionAskAgain: string;
  decisionUndo: string;
  decisionAddToCalendar: string;
  decisionOpenInMaps: string;
  eventsShareLinksTitle: string;
  eventsRotateShareLink: string;
  eventsRotateShareHint: string;
  eventsDuplicate: string;
  eventsDuplicateHint: string;

  // batch 3: ranked-choice finals (D4) + adults-only decisions (E2)
  cmprankedFinalTitle: string;
  cmprankedFinalBody: string;
  cmprankEmpty: string;
  cmprankChoiceHint: string;
  decisionRankedNote: string;
  engineInstructionRankedFinal: string;
  cmpadultsOnlyTitle: string;
  cmpadultsOnlyBody: string;
  decisionAdultsPill: string;
  decisionAdvisorySeat: string;
  errDecAdultsOnlySeat: string;

  // batch 4: guest seats (E3)
  familyGuestPill: string;
  familyGuestToggle: string;
  familyGuestExplain: string;
  familyGuestMark: string;
  familyGuestUnmark: string;
  familyRemoveGuests: string;
  errFamOrganizerOnlyGuests: string;
  errFamGuestNotOrganizer: string;

  // batch 4b: named link seats (issue #2)
  familyNamedSeatsLabel: string;
  familyNamedSeatsExplain: string;
  familyNamedSeatsOn: string;
  familyNamedSeatsOff: string;
  familyAddLinkSeatLabel: string;
  familyAddLinkSeatHint: string;
  familyAddLinkSeatPlaceholder: string;
  familyAddLinkSeatButton: string;
  familyPersonalLinkLabel: string;
  familyPersonalLinkShareTitle: string;
  familyPersonalLinkShareText: string;
  familyRotatePersonalLink: string;
  familyRevokePersonalLink: string;
  familyMessengerOptInExplain: string;
  familyMessengerOptInMint: string;
  familyMessengerOptInRefresh: string;
  familyMessengerOptInPending: string;
  familyMessengerOptInExpiresPrefix: string;
  errFamMessengerOptInUnavailable: string;
  errFamMessengerOptInForbidden: string;
  errFamMessengerOptInNotFound: string;
  familyroleLinkSeat: string;
  seatVotingAs: string;
  seatNotYou: string;
  seatHomeTitle: string;
  seatHomeEmpty: string;
  seatClaimTitle: string;
  seatClaimBody: string;
  seatClaimButton: string;
  seatClaimPending: string;
  seatNeedLinkTitle: string;
  seatNeedLinkBody: string;
  pubMetaPersonalLinkTitle: string;
  errFamOrganizerOnlyLinkSeats: string;
  errFamLinkSeatsOff: string;
  errFamLinkSeatNameRequired: string;
  errFamNotLinkSeat: string;
  errSeatLinkInvalid: string;
  logLinkSeatAdded: string;
  logPersonalLinkRotated: string;
  logSeatClaimed: string;

  // batch 5: organizer reminders (B3)
  decisionRemindLabel: string;
  decisionRemindOnNote: string;
  decisionRemindOffNote: string;
  decisionRemindTurnOn: string;
  decisionRemindTurnOff: string;
  reminderEmailSubject: string;
  reminderEmailBody: string;
};

const en: Messages = {
  brandName: "Quorum",
  tagline: "Family decisions, one round at a time.",
  landingLede: "Group the votes around the trip, the dinner, the party. Narrow it down in rounds. Keep track of what you decided.",
  feature1: "Every decision lives inside its event",
  feature2: "Ideas, shortlist, final: rounds that close themselves",
  feature3: "One link back to the family chat with what you decided",
  inAppHint: "Sign-in won’t work inside Messenger. Open this link in Safari or Chrome, then come back.",
  inAppOpenTitle: "Open in Safari or Chrome",
  inAppHintIos: "1. Tap ··· at the top right\n2. Tap Open in Safari\n3. Sign in there, then return to this link",
  inAppHintAndroid: "1. Tap ⋮ at the top right\n2. Tap Open in Chrome (or Open in browser)\n3. Sign in there, then return to this link",
  continueCta: "Continue with Google, Apple or Facebook",
  noPasswords: "No passwords. We only keep your name and photo so the family knows who voted.",
  finishSetup: "Finish setup",
  setupHint: "Sign-in turns on once Clerk is connected.",
  authinAppBrowserNotice: "Sign-in won’t work inside Messenger. Open this link in Safari or Chrome, then come back.",
  authnotFoundTitle: "That page isn’t here.",
  authnotFoundBody: "The link may be old, or the event it pointed to was removed.",
  authgoToMyFamily: "Go to my groups",
  authhome: "Home",
  homeKindTrip: "Trip",
  homeKindOuting: "Outing",
  homeKindMeal: "Meal",
  homeKindParty: "Party",
  homeKindEvent: "Event",
  homeRoundsOpen: "{count} rounds open",
  homeGatheringIdeas: "gathering ideas",
  homeDecisionsWaiting: "{count} decisions waiting",
  homeAllSettled: "all settled",
  homeGreeting: "Hi, {name}",
  homePeopleLink: "People",
  homeNeedsYouLabel: "Needs you",
  homeOpenCount: "{count} open",
  homeNothingWaiting: "Nothing waiting on you right now.",
  homeReasonTie: "ended in a tie",
  homeReasonNoQuorum: "closed with too few votes",
  homeReasonNothing: "closed with nothing to decide",
  homeOnYouPill: "On you",
  homeSortItOut: "Sort it out",
  homeIdeasWanted: "Ideas wanted",
  homePickUpTo: "pick up to {count}",
  homeAlsoFor: "also for {names}",
  homeVotedCount: "{count} of {total} voted",
  homeAddedIdeasCount: "{count} of {total} added ideas",
  homeAddIdea: "Add idea",
  homeVote: "Vote",
  homeSoloTitle: "It’s just you so far",
  homeSoloBody: "Send the invite link so the family can vote too. You can also add a seat for a kid or grandparent on the People page.",
  homeShareTitle: "Join {family} on {brand}",
  homeShareText: "Vote with us on {brand}",
  homeEventsLabel: "Events",
  homeSeePast: "See past",
  homeNoEventsTitle: "No events yet",
  homeNoEventsBody: "Start with the next thing you need to decide together: a trip, a birthday, Friday dinner.",
  homeDecidedCount: "{decided} of {total} decided",
  homeNoDecisions: "No decisions yet · add the first one",
  homePastLabel: "Past",
  homeNewEventAria: "New event",
  homeAlsoVoteFor: "You also vote for {names}",
  homeErrorTitle: "Something went sideways.",
  homeErrorBody: "That didn’t go through. Try again in a moment; if it keeps happening, go home and come back.",
  homeErrorReference: "Reference {digest}",
  homeErrorTryAgain: "Try again",
  homeErrorHome: "Home",
  eventsKindTrip: "Trip",
  eventsKindOuting: "Day out",
  eventsKindMeal: "Meal",
  eventsKindParty: "Party",
  eventsKindOther: "Something else",
  eventsBackHome: "Home",
  eventsNewTitle: "New event",
  eventsNewSubtitle: "The thing you’re deciding about. Decisions come next.",
  eventsFieldWhatIsIt: "What is it?",
  eventsTitlePlaceholder: "Summer ’27 Trip",
  eventsFieldKind: "Kind",
  eventsFieldStarts: "Starts",
  eventsStartsHintNew: "Optional. Leave blank if the dates are still up in the air.",
  eventsFieldEnds: "Ends",
  eventsCreatePending: "Creating…",
  eventsCreateSubmit: "Create event",
  eventsSummaryDecidedFallback: "decided",
  eventsShareHelpDecide: "Help us decide: {event}",
  eventsSummarySetAside: "set aside",
  eventsSummaryGatheringIdeas: "gathering ideas",
  eventsSummaryWaitingOrganizer: "waiting on the organizer",
  eventsSummarySeeItAll: "See it all: {url}",
  eventsCopySummaryLabel: "Copy summary for Messenger",
  eventsEdit: "Edit",
  eventsShareTitle: "{event} · what we’ve decided",
  eventsDatesOpen: "Dates open",
  eventsDecidedOfTotal: "{decided} of {decisions}",
  eventsDecidedSoFar: "Decided so far",
  eventsNothingSettled: "Nothing settled yet. The first decision usually goes fast.",
  eventsWhenLabel: "When",
  eventsNightCount: "{count} night",
  eventsDecisionsInOrder: "In order",
  eventsDecisionsHeading: "Decisions",
  eventsVotedCount: "{voted} of {total} voted",
  eventsNotYouYet: "not you yet",
  eventsChange: "Change",
  eventsVote: "Vote",
  eventsDecidedFallbackCap: "Decided",
  eventsSetAsideCap: "Set aside",
  eventsGatheringIdeasCap: "Gathering ideas",
  eventsIdeaCount: "{count} idea",
  eventsSoFar: "so far",
  eventsWaitingOrganizerCap: "Waiting on the organizer",
  eventsNotSettled: "Not settled",
  eventsSeeIdeas: "See ideas",
  eventsAddIdea: "Add idea",
  eventsReorderDecisions: "Reorder decisions",
  eventsMoveUp: "Move up",
  eventsMoveDown: "Move down",
  eventsAddDecision: "Add a decision",
  eventsEventStatusReopen: "This event is {status}. Reopen it to keep deciding.",
  eventsHowWeGotHere: "How we got here",
  eventsSeeAll: "See all",
  eventsMarkDone: "Mark this event done",
  eventsReopenEvent: "Reopen this event",
  eventsEditTitle: "Edit event",
  eventsFieldName: "Name",
  eventsStartsHintEdit: "Clear both to leave the dates open.",
  eventsSaveChanges: "Save changes",
  eventsDeleteTitle: "Delete this event",
  eventsDeleteWarning: "Removes every decision, vote and log line under it. There is no undo. Marking it done instead keeps the record.",
  eventsDeleteConfirm: "Yes, delete “{event}” for everyone",
  eventsDeleteSubmit: "Delete event",
  eventsLogEntryCount: "{count} entries",
  eventsLogNewestFirst: "Everything, newest first",
  newDecisionHeading: "New decision",
  decisionstepTiebreak: "Tiebreak",
  decisionpillWinner: "Winner",
  decisionpillToFinal: "To the final",
  decisionvotesFrom: "{votes} from {people}",
  decisionvoteCount: "{count} vote",
  decisionpersonCount: "{count} person",
  decisionpicksUpToEach: "up to {cap} each",
  decisionskippedCount: "{count} skipped",
  decisionskippedNames: "skipped: {names}",
  decisionprivateVotesNote: "{hidden} of {voters} voted privately, so this round shows counts only.",
  decisionvoterLeft: "someone who left",
  decisionviaCaster: "{name} (via {caster})",
  decisioncasterFallback: "someone",
  decisioneventClosedNote: "This event is {status}, so voting is closed here.",
  decisiondecidedOn: "Decided {date}",
  decisioneventDatesSet: "These are now the event’s dates.",
  decisioncopyForMessenger: "Copy for Messenger",
  decisioncopyDecidedLine: "Decided: {outcome}{tally}.",
  decisionreopenChangedMinds: "Changed your minds? Reopen the last round",
  decisionsetAsideNote: "This decision was set aside.",
  decisionbringItBack: "Bring it back",
  decisiondeleteForGood: "Delete for good…",
  decisiondeleteConfirmVotes: "Delete this decision and its votes for good.",
  decisiondeleteDecision: "Delete decision",
  decisionideasSoFar: "Ideas so far",
  decisionideaCount: "{count} idea",
  decisionnoIdeasYet: "No ideas yet. Be the first.",
  decisionsomeoneFallback: "Someone",
  decisionpersonsIdea: "{name}’s idea",
  decisionanonymousIdea: "Anonymous idea",
  decisiongotAllIdeas: "Got all the ideas?",
  decisionideasCloseHint: "Ideas rounds only close on their deadline. Start the next round whenever the list looks complete.",
  decisionstartTheFinal: "Start the final",
  decisionstartTheShortlist: "Start the shortlist",
  decisionsuggestDates: "Suggest dates",
  decisionaddDateRange: "Add a date range",
  decisionariaStart: "Start",
  decisionariaEnd: "End",
  decisionaddAnIdea: "Add an idea",
  decisionaddAnOption: "Add an option",
  decisionlongTextPlaceholder: "A paragraph: the plan, the place, the why",
  decisiontitlePlaceholder: "Beach house in Cascais",
  decisionwhyPlaceholder: "Why? (optional)",
  decisionsuggestAnonymously: "Suggest anonymously",
  decisionaddButton: "Add",
  decisionorganizerCollectingIdeas: "The organizer is collecting ideas for this one.",
  decisionstatusVotedHidden: "voted · hidden",
  decisionstatusVoted: "voted",
  decisionstatusSkipped: "skipped",
  decisionstatusNotYet: "not yet",
  decisionyourVote: "Your vote",
  decisionvotingFor: "Voting for {name}",
  decisionvotedOfTotal: "{voted} of {total} voted",
  decisionwaitingOn: "waiting on {names}",
  decisionideasCloseNote: "Ideas {closes}.",
  decisionchangeMindNote: "You can change your mind until the round closes. It {closes}, or as soon as everyone has voted.",
  decisioncopyAddIdeas: "Add your ideas, {closes}:",
  decisioncopyVote: "{round}. Vote, {closes}:",
  decisioncopyStillWaiting: "Still waiting on {names}.",
  nudgeStillWaiting: "Still waiting on {names} — vote by {deadline}: {link}",
  nudgePersonLink: "{name}: {link}",
  nudgeOpenInBrowser: "Open in Safari/Chrome — Messenger’s browser can block sign-in.",
  decisiontieHeading: "It’s a tie",
  decisiontieEndedLevel: "{options} ended level.",
  decisiontiedJoinAnd: "and",
  decisiontieOrganizerHint: "Run one more round between them, or just call it.",
  decisiontieMemberHint: "The organizer will break the tie.",
  decisiontiebreakRound: "Tiebreak round",
  decisionjustTake: "Just take {option}",
  decisionnotEnoughVotes: "Not enough votes",
  decisiontimeRanOut: "Time ran out with {turnout} of {members} voting.",
  decisionnoQuorumOrganizerHint: "Nothing was decided. Give it more time, go with the leader, or set it aside.",
  decisionnoQuorumMemberHint: "Nothing was decided yet. The organizer will give it more time or call it.",
  decisiongiveMoreTime: "Give it more time",
  decisiongoWith: "Go with {option}",
  decisionsetAside: "Set aside",
  decisionnothingToVote: "Nothing to vote on.",
  decisionnoIdeasCameIn: "No ideas came in before the round closed.",
  decisionclosedNoResult: "The round closed without a result.",
  decisionreopenOrSetAsideHint: "Reopen the last round, or set this decision aside.",
  decisionorganizerCanReopen: "The organizer can reopen it.",
  decisionreopenLastRound: "Reopen the last round",
  decisionhowItWent: "How it went",
  decisionearlierRounds: "Earlier rounds",
  decisionroundClosed: "{round} closed",
  decisioncloseEveryoneVoted: "everyone voted, so it closed early",
  decisioncloseDeadline: "time was up",
  decisioncloseNoQuorum: "time was up, too few voted",
  decisioncloseByOrganizer: "closed by the organizer",
  decisionideasCameIn: "{ideas} came in.",
  decisionshowMyHand: "Show my hand",
  decisionshowHand: "Show {name}’s hand",
  decisionorganizerLabel: "Organizer",
  decisioncloseRoundNow: "Close this round now",
  decisionreopenRoundN: "Reopen round {number}",
  decisionrenameLabel: "Rename",
  decisionsaveTitle: "Save title",
  decisionremoveOptionLabel: "Remove an option",
  decisionremove: "Remove",
  decisionfixOptionLabel: "Fix an option",
  decisionariaTitle: "Title",
  decisionnotePlaceholder: "Note (optional)",
  decisionsaveOption: "Save option",
  decisionjustCallIt: "Just call it",
  decisiondecide: "Decide",
  decisionsetThisAside: "Set this decision aside",
  decisiondeleteThisDots: "Delete this decision…",
  decisiondeleteConfirmAll: "Delete it and all its votes for good.",
  decisionorganizerFooter: "These are for you and whoever asked the question. Everything here is written to the event’s log.",
  decisionpillAskedAnonymously: "Asked anonymously",
  familybackHome: "Home",
  familyintroSubtitle: "Everyone in this group can vote on its events.",
  familyinviteLinkLabel: "Invite link",
  familyshareTitle: "Join {family} on {brand}",
  familyshareText: "Vote with us on {brand}",
  familyinviteJoinNote: "Anyone with the link can join after signing in.",
  familyrotateInvite: "Make a new link (old one stops working)",
  familymembersHeading: "Members",
  familyseatCount: "{count} seats",
  familyyouSuffix: " (you)",
  familyroleOrganizer: "Organizer",
  familyroleProxyDesc: "No account · someone votes for them",
  familyroleMember: "Member",
  familymakeOrganizer: "Make organizer",
  familymakeMember: "Make member",
  familyremove: "Remove",
  familyproxyPill: "proxy",
  familyrenameToggle: "Rename",
  familynameFieldAria: "Name",
  familysaveMember: "Save",
  familyvotePrivacyToggle: "Vote privacy",
  familyprivacyStatusMineHidden: "Your votes start hidden.",
  familyprivacyStatusMineShown: "Your votes are shown by name.",
  familyprivacyStatusOtherHidden: "{name}'s votes start hidden.",
  familyprivacyStatusOtherShown: "{name}'s votes are shown by name.",
  familyprivacyExplain: "Hidden votes are counted, and still recorded under the name. If anyone hides, that round shows counts only. You can show your hand on any decision.",
  familyprivacyToggleMineShow: "Show my votes by name",
  familyprivacyToggleMineHide: "Hide my votes by default",
  familyprivacyToggleOtherShow: "Show {name}'s votes by name",
  familyprivacyToggleOtherHide: "Hide {name}'s votes by default",
  familyproxyManagerToggle: "Who votes for them",
  familyhandToAria: "Hand to",
  familyhandOver: "Hand over",
  familyaddProxyLabel: "Add someone without a phone",
  familyaddProxyHint: "A kid or a grandparent. You cast their vote from your screen, and it counts like everyone else's. Up to four per organizer.",
  familyaddProxyPlaceholder: "Ruby",
  familyaddSeat: "Add a seat",
  familynonOrganizerNote: "Organizers add seats for kids and relatives without accounts, and can make another adult an organizer.",
  familyleave: "Leave this group",
  familyrenameFamilyLabel: "Rename the group",
  familysaveName: "Save name",
  familydeleteToggle: "Delete this group…",
  familydeleteConfirm: "Delete {family} and every event, decision and vote in it. This can't be undone.",
  familydeleteButton: "Delete the whole group",
  familynewTitle: "Who's deciding together?",
  familynewSubtitle: "Start your first group, then send everyone one invite link.",
  familynameFieldLabel: "Group name",
  familynamePlaceholder: "The Smiths",
  familystartButton: "Start the group",
  familyjoinCodeLabel: "Have an invite code?",
  familyjoinCodeHint: "It's the last part of the invite link someone sent you.",
  familyjoinCodePlaceholder: "abcd2345",
  familyjoinButton: "Join a group",
  pubMetaInviteTitle: "Invite",
  pubMetaJoinFamilyTitle: "Join {family} on {brand}",
  pubMetaInviteBrandTitle: "Invite · {brand}",
  pubMetaJoinDescription: "{count} people in. Sign in with Google, Apple or Facebook to vote with them.",
  pubMetaInviteInvalidDescription: "This invite link is no longer valid.",
  pubInvalidTitle: "That invite link isn’t valid.",
  pubInvalidBody: "It may have been replaced. Ask whoever sent it for a fresh one.",
  pubGoToYourFamily: "Go to your groups",
  pubHome: "Home",
  pubInvitedToJoin: "You’re invited to join",
  pubPeopleIn: "{count} people in",
  pubInAppBrowserHint: "Sign-in won’t work inside Messenger. Open this link in Safari or Chrome, then come back.",
  pubContinueSocial: "Continue with Google, Apple or Facebook",
  pubImNewHere: "I’m new here",
  pubNoPasswords: "No passwords. We only keep your name and photo so the family knows who voted.",
  pubJoiningPending: "Joining…",
  pubJoinAsName: "Join as {name}",
  pubMetaSummaryTitle: "Summary",
  pubMetaDecidedCount: "{decided} of {total} decided",
  pubMetaOpenCount: "{count} open",
  pubMetaDecidedTitle: "{event} · what we’ve decided",
  pubLinkDead: "This link doesn’t point to anything any more.",
  pubUpdatedTime: "Updated {time}",
  pubDecidedHeading: "What we’ve decided",
  pubReadOnlyLink: "{family} · read-only link",
  pubDatesTBD: "Dates to be decided",
  pubPeopleCount: "{count} people",
  pubNightsCount: "{count} night",
  pubNoDecisions: "No decisions yet.",
  pubSetAside: "Set aside",
  pubGatheringIdeas: "Gathering ideas",
  pubWaitingOrganizer: "Waiting on the organizer",
  pubOnlyFamilyVotes: "Only the family can vote",
  pubDecidedToGo: "{decided} decided · {remaining} to go",
  pubOpenAndVote: "Open it and vote",
  pubJoinToVote: "Join {family} to vote",
  pubHowWeGotHere: "How we got here",
  cmppickOne: "Pick one",
  cmppickUpTo: "Pick up to {max}",
  cmpchangeVote: "Change my vote · {count} picked",
  cmpcastVote: "Cast my vote · {count} picked",
  cmpshowMore: "Show more",
  cmpshowLess: "Show less",
  cmphideVote: "Hide my vote",
  cmphideVoteHint: "Still recorded under your name, just not shown to the family. If anyone hides, this round shows counts only.",
  cmpskipDone: "Skipped · whatever you all pick",
  cmpskip: "Skip this one · whatever you all pick",
  cmptonight: "Tonight",
  cmponeDay: "1 day",
  cmpthreeDays: "3 days",
  cmponeWeek: "1 week",
  cmpround1Closes: "Round 1 closes",
  cmptonightHint: "8pm your time. Later rounds get a day each.",
  cmpdeadlineHint: "Later rounds get the same. A round also closes as soon as everyone has voted or skipped.",
  cmpformatHintText: "A short line each.",
  cmpformatHintLongText: "A paragraph each: a plan, a place, the why.",
  cmpformatHintDate: "Date ranges. The winner can set the event’s dates.",
  cmpplanBodyQuick: "One round. Tonight’s dinner.",
  cmpplanBodyShortlist: "Two rounds. Narrow it down, then pick.",
  cmpplanBodyIdeas: "Three rounds. Gather ideas first.",
  cmpcountHintIdeas: "Starting with ideas? Leave these empty and everyone adds their own.",
  cmpcountHintExactly: "Exactly {min}.",
  cmpcountHintAtLeast: "At least {min}.",
  cmpcountHintPicks: " With {count} options everyone picks up to {picks}.",
  cmptwoOptions: "The two options",
  cmpoptionYes: "Yes",
  cmpoptionNo: "No",
  cmpyesNo: "Yes / No",
  cmpoptionsOnePerLine: "Options, one per line",
  cmpoptionsPlaceholderText: "Apartment in Alfama\nBeach house in Cascais\nHotel near Belém",
  cmpoptionsAParagraphEach: "Options, a paragraph each",
  cmpoptionPlaceholderLong: "Apartment in Alfama. Walkable, near the tram, and the terrace fits all of us for dinner.",
  cmpdateRangesToChoose: "Date ranges to choose from",
  cmpdateRangeStart: "{label} start",
  cmpdateRangeEnd: "{label} end",
  cmpoptionN: "Option {n}",
  cmpwhatDeciding: "What are we deciding?",
  cmptitlePlaceholder: "Where do we stay?",
  cmpsectionFormat: "Format",
  cmpsectionType: "Type",
  cmptypeHintAb: "Two options, pick one. Settled in one round.",
  cmptypeHintSingle: "Pick one of several.",
  cmptypeHintMulti: "Everyone picks up to {picks}; the most picks wins.",
  cmpeachPersonPicks: "Each person picks up to",
  cmponeRoundAb: "One round: A or B is settled in one vote.",
  cmpsectionRounds: "Rounds",
  cmptoggleAddIdeasTitle: "Anyone can add ideas",
  cmptoggleAddIdeasBody: "Turn off to keep it to you",
  cmptoggleWinnerDatesTitle: "Winner sets the event’s dates",
  cmptoggleWinnerDatesBody: "The winning range becomes the event’s dates",
  cmptoggleAnonTitle: "Ask anonymously",
  cmptoggleAnonBody: "Your name stays off the question and its options. It’s still recorded.",
  cmpstartingPending: "Starting…",
  cmpstartRound1Ideas: "Start round 1 · gather ideas",
  cmpstartRound1: "Start round 1",
  cmpcopyForMessenger: "Copy for Messenger",
  cmpcopied: "Copied",
  cmptextToCopy: "Text to copy",
  cmpcopyLink: "Copy link",
  cmpcopyThisLinkPrompt: "Copy this link",
  cmplinkCopiedPaste: "Link copied. Paste it into Messenger.",
  cmpshare: "Share",
  uibackLabel: "Back",
  fmtclosingNow: "closing now",
  fmtclosesInMinutes: "closes in {n} min",
  fmtclosesInHours: "closes in {n}h",
  fmtclosesAt: "closes {when}",
  fmtclosesInDays: "closes in {n} days",
  fmtjustNow: "just now",
  fmtMinutesAgo: "{n} min ago",
  fmtHoursAgo: "{n}h ago",
  fmtDaysAgo: "{n}d ago",
  fmtnightsCount: "{n} night",
  fmtdateRangeTitle: "{range} · {nights}",
  errFamnameFamilyRequired: "Give the group a name.",
  errFaminviteCodeInvalid: "That invite code doesn't look right.",
  errFaminviteLinkExpired: "That invite link is not valid any more. Ask for a fresh one.",
  errFamorganizerOnlyAddSeat: "Only an organizer can add a seat for someone. Ask them to make you an organizer.",
  errFamnamePersonRequired: "Give them a name.",
  errFamduplicateNameAddInitial: "There is already a {name} here. Add a last initial.",
  errFamproxyLimitReached: "You can vote for up to {max} people. Ask another adult to add the rest.",
  errFamnotProxySeat: "That seat is not a proxy seat.",
  errFamremoveSeatNotAllowed: "Only the person who added them, or an organizer, can remove a seat.",
  errFamorganizerOnlyRemovePeople: "Only an organizer can remove people.",
  errFampersonNotInFamily: "That person is not in this group.",
  errFamcannotRemoveSelf: "You can't remove yourself.",
  errFamcannotRemoveOrganizer: "Organizers can't be removed here.",
  errFamorganizerOnlyGeneric: "Only an organizer can do that.",
  errFamorganizerNeedsAccount: "Only someone with an account can be an organizer.",
  errFamorganizerOnlyChangeInvite: "Only an organizer can change the invite link.",
  errFammakeOrganizerBeforeLeaving: "Make someone else an organizer before you leave.",
  errFamnotAnOrganizer: "They aren't an organizer.",
  errFamneedOneOrganizerDemote: "Make someone else an organizer first — a group needs one.",
  errFamorganizerOnlyMoveSeat: "Only an organizer can move a seat.",
  errFamhandToOrganizer: "Hand it to another organizer.",
  errFamorganizerOnlyDeleteFamily: "Only an organizer can delete the group.",
  errFamconfirmDeleteRequired: "Tick the box to confirm you want to delete everything.",
  errFamrenameNotAllowed: "You can rename yourself; an organizer can rename anyone.",
  errFamduplicateName: "There is already a {name} here.",
  errFamprivacyNotAllowed: "Only that person, or whoever votes for them, can change this.",
  errDecEventClosedAddDecisions: "This event is closed. Reopen it to add decisions.",
  errDecTitleRequired: "What are we deciding? Give it a title.",
  errDecDeadlineInvalid: "That deadline doesn't look right.",
  errDecAbJustTwo: "A or B is just two options. Use multiple choice for more.",
  errDecTooManyOptions: "Too many options.",
  errDecDateInvalid: "One of the dates doesn't look right.",
  errDecEndBeforeStart: "An end date is before its start date.",
  errDecPickDatesFirst: "Pick the dates first.",
  errDecTypeIdeaFirst: "Type the idea first.",
  errDecDecisionClosed: "This decision is closed.",
  errDecEventClosed: "This event is closed.",
  errDecAbKeepsTwoOptions: "This is an A or B question, so it keeps its two options.",
  errDecNoRoundOpenNow: "No round is open right now.",
  errDecNoAddDuringFinal: "Options can't be added during the final. Reopen the previous round instead.",
  errDecOnlyOrganizerAddShortlist: "Only the organizer can add options once the shortlist has started.",
  errDecOrganizerCollectingIdeas: "The organizer is collecting ideas for this one.",
  errDecIdeaAlreadyListed: "That idea is already on the list.",
  errDecAlreadySettled: "This decision is already settled.",
  errDecCantVoteFromSeat: "You can't vote from that seat.",
  errDecCantActFromSeat: "You can't do that from this seat.",
  errDecNoVoteIdeasRound: "Nobody votes during the ideas round.",
  errDecPickOneOrSkip: "Pick at least one, or skip.",
  errDecRoundJustClosed: "That round just closed.",
  errDecOptionNoLongerRunning: "One of those options is no longer in the running.",
  errDecPickOne: "Pick one.",
  errDecPickUpTo: "Pick up to {cap}.",
  errDecOnlyOrganizerOrAsker: "Only the organizer, or whoever asked this, can do that.",
  errDecNoRoundOpen: "No round is open.",
  errDecNoRoundToExtend: "No round is open to extend.",
  errDecNothingToReopen: "Nothing to reopen yet.",
  errDecOnlyLastClosedReopen: "Only the last closed round can be reopened.",
  errDecAlreadySettledReopen: "This decision is already settled. Reopen it first.",
  errDecOptionNotRunning: "That option isn't in the running.",
  errDecNoTieToBreak: "There is no tie to break.",
  errDecAbKeepsTwoFixInstead: "An A or B question keeps its two options. Fix one instead.",
  errDecRemoveOnlyWhileOpen: "Options can only be removed while a round is open.",
  errDecNoRemoveDuringFinal: "Options can't be removed during the final. Reopen the previous round instead.",
  errDecGiveTitle: "Give it a title.",
  errDecTickToDelete: "Tick the box to delete this decision for good.",
  errDecNotSetAside: "This decision isn't set aside.",
  errDecNoRoundToBringBack: "There is no round to bring back.",
  errDecGiveOptionTitle: "Give the option a title.",
  errDecOptionNotHere: "That option isn't here.",
  errDecOptionNameTaken: "Another option already has that name.",
  errDecShowHandAfterClose: "You can show your hand once the round has closed.",
  errDecNotYourSeat: "That isn't your seat.",
  errDecNounOptions: "options",
  errDecNounDateRanges: "date ranges",
  errDecAbNeedsTwo: "A or B needs exactly two different {noun}.",
  errDecShortlistNeedsMin: "A shortlist needs at least {count} {noun}, or use a quick vote.",
  errDecMultiNeedsMin: "Pick several needs at least {count} {noun}, or switch to multiple choice.",
  errDecQuickNeedsMin: "A quick vote needs at least {count} {noun}.",
  errDecOnePerLine: ", one per line",
  errDecActorSomeone: "Someone",
  errDecQuickVoteLabel: "quick vote",
  errDecRoundsCount: "{count} rounds",
  errDecLogOpened: "{actor} opened \"{title}\" ({summary}).",
  errDecLogSuggested: "{actor} suggested \"{title}\".",
  errDecLogProxyVoted: "{voter} voted for {seat}.",
  errDecLogExtended: "{actor} gave round {number} more time.",
  errDecLogReopened: "{actor} reopened round {number}{clearedOutcome}{votesAgain}.",
  errDecReopenClearedOutcome: " and cleared the outcome",
  errDecReopenVotesAgain: "; everyone votes again",
  errDecLogDecided: "{title} decided: {option}. {actor} called it.",
  errDecLogTiebreak: "{actor} started a tiebreak between {options}.",
  errDecAndJoiner: " and ",
  errDecAnOption: "an option",
  errDecLogSetAside: "{actor} set \"{title}\" aside.",
  errDecLogRemoved: "{actor} removed \"{option}\".",
  errDecLogRenamed: "{actor} renamed \"{oldTitle}\" to \"{newTitle}\".",
  errDecLogOptionChanged: "{actor} changed \"{oldTitle}\" to \"{newTitle}\".",
  errDecLogBroughtBack: "{actor} brought \"{title}\" back.",
  errDecEventNameRequired: "Give the event a name.",
  errDecEventDateInvalid: "That date doesn't look right.",
  errDecEventEndBeforeStart: "The end date is before the start date.",
  errDecEventGone: "That event is gone.",
  errDecOnlyOrganizerChange: "Only the organizer can change this.",
  errDecOnlyOrganizerEdit: "Only the organizer can edit this.",
  errDecOnlyOrganizerDeleteEvent: "Only an organizer can delete an event.",
  errDecTickToDeleteEvent: "Tick the box to confirm you want to delete it.",
  errDecLogEventStarted: "{actor} started {title}.",
  errDecLogEventUpdated: "{actor} {changes}.",
  errDecChangeRenamedTo: "renamed it to \"{title}\"",
  errDecChangeSetDates: "set the dates to {startsOn}{endRange}",
  errDecDateToRange: " to {endsOn}",
  errDecChangeClearedDates: "cleared the dates",

  // engine + format labels
  enginePlanQuick: "Quick vote",
  enginePlanShortlistFinal: "Shortlist, then final",
  enginePlanIdeasShortlistFinal: "Ideas, shortlist, final",
  engineFormatText: "Text",
  engineFormatLongText: "Long text",
  engineFormatDate: "Dates",
  engineVoteTypeAb: "A or B",
  engineVoteTypeSingle: "Multiple choice",
  engineVoteTypeMulti: "Pick several",
  engineRoundIdeas: "Ideas",
  engineRoundShortlist: "Shortlist",
  engineRoundFinal: "Final",
  engineRoundTiebreak: "Tiebreak",
  engineRoundQuickVote: "Quick vote",
  engineRoundNofM: "Round {number} of {total} · {label}",
  engineInstructionIdeas: "Add ideas. Nobody votes yet.",
  engineInstructionPickOne: "Pick one.",
  engineInstructionPickUpTo: "Pick up to {max}.",
  engineInstructionShortlist: "{picks} The top {advanceCount} go to the final.",
  engineInstructionFinal: "{picks} The most votes wins.",
  fmtClosingNow: "closing now",
  fmtClosesInMin: "closes in {n} min",
  fmtClosesInHours: "closes in {n}h",
  fmtClosesInDays: "closes in {n} days",
  fmtClosesWhen: "closes {when}",
  fmtDeadlineInMin: "{n} min",
  fmtDeadlineInHours: "{n}h",
  fmtJustNow: "just now",
  fmtMinAgo: "{n} min ago",
  fmtNightSingular: "{count} night",
  fmtNightPlural: "{count} nights",
  mgroupYourGroups: "Your groups",
  mgroupGroupLabel: "Group",
  mgroupManagePeople: "Manage people",
  mgroupNewOrJoin: "New or join a group",
  familyAddFromOtherGroups: "Add from your other groups",
  familyAddFromOtherGroupsHint: "People you already share a group with. Adding them gives them a seat here straight away — no invite link needed.",
  familyInGroups: "In {groups}",
  familyAddPersonButton: "Add",
  familyAddGroupTitle: "Add a group",
  familyAddGroupSubtitle: "Start a new group, or join one with an invite code. You can switch between your groups any time.",
  familyCreateGroupButton: "Create group",
  errFamGroupGone: "That group is gone.",
  errFamNotInGroup: "You're not in that group.",
  errFamOrganizerOnlyAddPeople: "Only an organizer can add people.",
  errFamAlreadyHere: "You're already here.",
  errFamShareGroupToAdd: "You can only add someone you already share a group with.",
  errFamPersonUnreachable: "That person isn't reachable any more.",
  errFamOrganizerOnlyRenameGroup: "Only an organizer can rename the group.",

  feedbackEntryLink: "Send feedback",
  feedbackBackHome: "Home",
  feedbackTitle: "Send feedback",
  feedbackSubtitle: "An idea, a bug, or something you wish worked differently. If we take it up it becomes a public issue we can track — posted without your name.",
  feedbackKindLabel: "What kind?",
  feedbackKindBug: "Something's broken",
  feedbackKindIdea: "An idea",
  feedbackKindOther: "Something else",
  feedbackMessageLabel: "Your feedback",
  feedbackMessagePlaceholder: "What would you change?",
  feedbackPrivacyNote: "Please leave out names, emails and links — this is posted publicly without your name, and personal details and links are stripped automatically.",
  feedbackSubmit: "Send",
  feedbackSubmitPending: "Sending…",
  feedbackSentTitle: "Thanks — got it.",
  feedbackSentBody: "We read every one. If we act on it, it becomes a public issue, never with your name.",
  feedbackSendAnother: "Send another",
  feedbackReviewLinkOwner: "Review the queue",
  feedbackReviewTitle: "Feedback queue",
  feedbackReviewSubtitle: "Read the exact text, edit if needed, then post it anonymously to the tracker. Nothing here is public yet.",
  feedbackReviewEmpty: "Nothing waiting. New feedback lands here for review before anything is posted.",
  feedbackReviewNotConnected: "GitHub isn't connected, so nothing can be posted yet. Set GITHUB_FEEDBACK_TOKEN and GITHUB_FEEDBACK_REPO to turn posting on.",
  feedbackReviewFrom: "From {who}",
  feedbackReviewInternal: "Shown to you for review only — never posted to the issue.",
  feedbackReviewEditHint: "Edit before posting if anything needs trimming. Links and personal details are stripped again on post.",
  feedbackReviewApprove: "Post to GitHub",
  feedbackReviewApprovePending: "Posting…",
  feedbackReviewReject: "Reject",
  feedbackReviewPostedBanner: "Posted to GitHub.",
  feedbackReviewRejectedBanner: "Rejected — it won't be posted.",
  feedbackReviewFailedNote: "The last attempt to post this failed. Try again.",
  feedbackReviewRecentLabel: "Recently handled",
  feedbackReviewPostedPill: "Posted",
  feedbackReviewRejectedPill: "Rejected",
  feedbackReviewViewIssue: "View issue #{number}",
  errFeedbackTooShort: "Add a little more detail first.",
  errFeedbackTooMany: "That's a lot of feedback for one day — try again tomorrow.",
  errFeedbackGone: "That item is no longer in the queue.",
  errFeedbackNotConnected: "GitHub isn't connected, so this can't be posted yet.",
  errFeedbackPostFailed: "Couldn't post to GitHub just now. It's saved — try again.",
  homeCopyNudge: "Copy nudge",
  homeDecidedLink: "Decided",
  decidedTitle: "What we’ve decided",
  decidedEmpty: "Nothing decided yet. Settled decisions collect here as the family makes them.",
  decidedInEvent: "in {event}",
  trailWon: "won {winner}–{runnerUp}",
  eventsQuietTitle: "Quiet for a while",
  eventsQuietBody: "Nothing has happened here in {weeks} weeks. Wrap it up, or keep deciding?",
  decisionGridTitle: "Who can make which dates",

  errDecLogAskedAgain: "{actor} asked “{title}” again.",
  errDecLogEventStartedFrom: "{actor} started this event from “{title}”.",
  eventsCopyTitle: "{title} (copy)",
  decisionAskAgain: "Ask again",
  decisionUndo: "Undo",
  decisionAddToCalendar: "Add to calendar",
  decisionOpenInMaps: "Open in Maps",
  eventsShareLinksTitle: "Sharing",
  eventsRotateShareLink: "Make a new share link",
  eventsRotateShareHint: "The old read-only link stops working. Use this if it leaked.",
  eventsDuplicate: "Duplicate as a new event",
  eventsDuplicateHint: "Copies the decisions and their options as a fresh checklist, set aside so you open each when you’re ready. No votes carry over.",

  cmprankedFinalTitle: "Ranked final round",
  cmprankedFinalBody: "In the final, everyone ranks the options; the lowest drops until one has a majority.",
  cmprankEmpty: "Tap the options in your order — favorite first.",
  cmprankChoiceHint: "Tap to rank; tap a ranked one to remove it.",
  decisionRankedNote: "Counted by instant-runoff: the lowest choice drops until one has a majority.",
  engineInstructionRankedFinal: "Rank them. The lowest drops until one has a majority.",
  cmpadultsOnlyTitle: "Adults decide",
  cmpadultsOnlyBody: "Kids’ seats can follow along but don’t count toward this one.",
  decisionAdultsPill: "Adults decide",
  decisionAdvisorySeat: "This one’s for the adults. {name} can follow along, but the vote won’t count.",
  errDecAdultsOnlySeat: "This decision is for adults, so that seat can’t vote on it.",

  familyGuestPill: "Guest",
  familyGuestToggle: "Guest access",
  familyGuestExplain: "A one-event visitor. They vote and count like anyone while they’re here; remove all guests in one tap when the event is over.",
  familyGuestMark: "Mark as a guest",
  familyGuestUnmark: "No longer a guest",
  familyRemoveGuests: "Remove all guests ({count})",
  errFamOrganizerOnlyGuests: "Only an organizer can manage guests.",
  errFamGuestNotOrganizer: "An organizer can’t be a guest.",

  familyNamedSeatsLabel: "Vote without signing in",
  familyNamedSeatsExplain: "For relatives in Messenger or anyone without a Google or Apple account. Each person gets a personal link; they tap their name once, then vote from that link.",
  familyNamedSeatsOn: "Turn off link voting",
  familyNamedSeatsOff: "Turn on link voting",
  familyAddLinkSeatLabel: "Add a named seat",
  familyAddLinkSeatHint: "Creates a personal /p/ link you can DM. They never need an account.",
  familyAddLinkSeatPlaceholder: "Nana",
  familyAddLinkSeatButton: "Add seat + link",
  familyPersonalLinkLabel: "Personal voting link",
  familyPersonalLinkShareTitle: "{name}'s voting link on {brand}",
  familyPersonalLinkShareText: "This link is just for {name}.",
  familyRotatePersonalLink: "Make a new link (old one stops working)",
  familyRevokePersonalLink: "Remove seat",
  familyMessengerOptInExplain: "This Messenger link connects this seat’s Messenger to the group. It expires soon — send it only to that person.",
  familyMessengerOptInMint: "Make a Messenger link",
  familyMessengerOptInRefresh: "Make a new Messenger link",
  familyMessengerOptInPending: "Making link…",
  familyMessengerOptInExpiresPrefix: "Expires",
  errFamMessengerOptInUnavailable: "Messenger opt-in links aren’t available on this deployment yet.",
  errFamMessengerOptInForbidden: "Only an organizer can make a Messenger link.",
  errFamMessengerOptInNotFound: "That seat isn’t available for a Messenger link.",
  familyroleLinkSeat: "votes by link",
  seatVotingAs: "Voting as {name}.",
  seatNotYou: "Not you?",
  seatHomeTitle: "Your ballots",
  seatHomeEmpty: "Nothing needs you right now. Check back when someone starts a round.",
  seatClaimTitle: "Vote as {name}",
  seatClaimBody: "This link is just for you. Tap below to open your ballot on this phone.",
  seatClaimButton: "I'm {name}",
  seatClaimPending: "Opening…",
  seatNeedLinkTitle: "Need a personal link",
  seatNeedLinkBody: "Ask whoever runs the group to send you your voting link. It looks like /p/…",
  pubMetaPersonalLinkTitle: "Your voting link",
  errFamOrganizerOnlyLinkSeats: "Only an organizer can manage link seats.",
  errFamLinkSeatsOff: "Turn on link voting first.",
  errFamLinkSeatNameRequired: "Enter a name for this seat.",
  errFamNotLinkSeat: "That seat is not a link seat.",
  errSeatLinkInvalid: "That voting link isn’t valid any more. Ask for a fresh one.",
  logLinkSeatAdded: "{organizer} added a link seat for {name}.",
  logPersonalLinkRotated: "{organizer} made a new voting link for {name}.",
  logSeatClaimed: "{name} opened their voting link.",

  decisionRemindLabel: "Email me reminders",
  decisionRemindOnNote: "On: you’ll get an email when a round is closing with people still to vote. Only you — never the family.",
  decisionRemindOffNote: "Off. The app never emails the family.",
  decisionRemindTurnOn: "Turn on reminders",
  decisionRemindTurnOff: "Turn off reminders",
  reminderEmailSubject: "Still waiting on “{title}”",
  reminderEmailBody: "Still waiting on {waiting} — vote by {deadline}: {link}\n\nOpen in Safari/Chrome — Messenger’s browser can block sign-in.",
};

const es: Messages = {
  brandName: "Cuórum",
  tagline: "Decisiones en familia, ronda a ronda.",
  landingLede: "Junta los votos en torno al viaje, la cena, la fiesta. Ve reduciendo las opciones por rondas. Guarda lo que decidieron.",
  feature1: "Cada decisión vive dentro de su evento",
  feature2: "Ideas, finalistas y ronda final: rondas que se cierran solas",
  feature3: "Un enlace de vuelta al chat de la familia con lo que decidieron",
  inAppHint: "El inicio de sesión no funciona dentro de Messenger. Abre este enlace en Safari o Chrome y vuelve.",
  inAppOpenTitle: "Abrir en Safari o Chrome",
  inAppHintIos: "1. Toca ··· arriba a la derecha\n2. Toca Abrir en Safari\n3. Inicia sesión allí y vuelve a este enlace",
  inAppHintAndroid: "1. Toca ⋮ arriba a la derecha\n2. Toca Abrir en Chrome (o Abrir en el navegador)\n3. Inicia sesión allí y vuelve a este enlace",
  continueCta: "Continuar con Google, Apple o Facebook",
  noPasswords: "Sin contraseñas. Solo guardamos tu nombre y foto para que la familia sepa quién votó.",
  finishSetup: "Terminar la configuración",
  setupHint: "El inicio de sesión se activa cuando Clerk esté conectado.",
  authinAppBrowserNotice: "El inicio de sesión no funciona dentro de Messenger. Abre este enlace en Safari o Chrome y vuelve.",
  authnotFoundTitle: "Esa página no está aquí.",
  authnotFoundBody: "Puede que el enlace sea antiguo o que se haya eliminado el evento al que apuntaba.",
  authgoToMyFamily: "Ir a mis grupos",
  authhome: "Inicio",
  homeKindTrip: "Viaje",
  homeKindOuting: "Salida",
  homeKindMeal: "Comida",
  homeKindParty: "Fiesta",
  homeKindEvent: "Evento",
  homeRoundsOpen: "{count} rondas abiertas",
  homeGatheringIdeas: "recopilando ideas",
  homeDecisionsWaiting: "{count} decisiones pendientes",
  homeAllSettled: "todo decidido",
  homeGreeting: "Hola, {name}",
  homePeopleLink: "Personas",
  homeNeedsYouLabel: "Te toca a ti",
  homeOpenCount: "{count} pendientes",
  homeNothingWaiting: "No hay nada pendiente para ti ahora.",
  homeReasonTie: "terminó en empate",
  homeReasonNoQuorum: "cerró con muy pocos votos",
  homeReasonNothing: "cerró sin nada que decidir",
  homeOnYouPill: "Depende de ti",
  homeSortItOut: "Resuélvelo",
  homeIdeasWanted: "Se buscan ideas",
  homePickUpTo: "elige hasta {count}",
  homeAlsoFor: "también por {names}",
  homeVotedCount: "{count} de {total} votaron",
  homeAddedIdeasCount: "{count} de {total} aportaron ideas",
  homeAddIdea: "Agregar idea",
  homeVote: "Votar",
  homeSoloTitle: "Por ahora estás tú nada más",
  homeSoloBody: "Comparte el enlace de invitación para que la familia también pueda votar. También puedes agregar un lugar para un niño o un abuelo en la página de Personas.",
  homeShareTitle: "Únete a {family} en {brand}",
  homeShareText: "Vota con nosotros en {brand}",
  homeEventsLabel: "Eventos",
  homeSeePast: "Ver anteriores",
  homeNoEventsTitle: "Aún no hay eventos",
  homeNoEventsBody: "Empieza con lo próximo que tengan que decidir juntos: un viaje, un cumpleaños, la cena del viernes.",
  homeDecidedCount: "{decided} de {total} decididas",
  homeNoDecisions: "Aún no hay decisiones · agrega la primera",
  homePastLabel: "Anteriores",
  homeNewEventAria: "Nuevo evento",
  homeAlsoVoteFor: "También votas por {names}",
  homeErrorTitle: "Algo salió mal.",
  homeErrorBody: "No se pudo completar. Inténtalo de nuevo en un momento; si sigue pasando, vuelve al inicio y regresa.",
  homeErrorReference: "Referencia {digest}",
  homeErrorTryAgain: "Intentar de nuevo",
  homeErrorHome: "Inicio",
  eventsKindTrip: "Viaje",
  eventsKindOuting: "Salida",
  eventsKindMeal: "Comida",
  eventsKindParty: "Fiesta",
  eventsKindOther: "Otra cosa",
  eventsBackHome: "Inicio",
  eventsNewTitle: "Nuevo evento",
  eventsNewSubtitle: "Aquello sobre lo que van a decidir. Las decisiones vienen después.",
  eventsFieldWhatIsIt: "¿Qué es?",
  eventsTitlePlaceholder: "Viaje de verano ’27",
  eventsFieldKind: "Tipo",
  eventsFieldStarts: "Empieza",
  eventsStartsHintNew: "Opcional. Déjalo en blanco si las fechas aún no están claras.",
  eventsFieldEnds: "Termina",
  eventsCreatePending: "Creando…",
  eventsCreateSubmit: "Crear evento",
  eventsSummaryDecidedFallback: "decidido",
  eventsShareHelpDecide: "Ayúdanos a decidir: {event}",
  eventsSummarySetAside: "omitida",
  eventsSummaryGatheringIdeas: "reuniendo ideas",
  eventsSummaryWaitingOrganizer: "esperando al organizador",
  eventsSummarySeeItAll: "Míralo todo: {url}",
  eventsCopySummaryLabel: "Copiar resumen para Messenger",
  eventsEdit: "Editar",
  eventsShareTitle: "{event} · lo que decidimos",
  eventsDatesOpen: "Fechas por definir",
  eventsDecidedOfTotal: "{decided} de {decisions}",
  eventsDecidedSoFar: "Decidido hasta ahora",
  eventsNothingSettled: "Nada decidido todavía. La primera decisión suele ser rápida.",
  eventsWhenLabel: "Cuándo",
  eventsNightCount: "{count} noche",
  eventsDecisionsInOrder: "En orden",
  eventsDecisionsHeading: "Decisiones",
  eventsVotedCount: "{voted} de {total} votaron",
  eventsNotYouYet: "tú todavía no",
  eventsChange: "Cambiar",
  eventsVote: "Votar",
  eventsDecidedFallbackCap: "Decidido",
  eventsSetAsideCap: "Omitida",
  eventsGatheringIdeasCap: "Reuniendo ideas",
  eventsIdeaCount: "{count} idea",
  eventsSoFar: "hasta ahora",
  eventsWaitingOrganizerCap: "Esperando al organizador",
  eventsNotSettled: "Sin decidir",
  eventsSeeIdeas: "Ver ideas",
  eventsAddIdea: "Agregar idea",
  eventsReorderDecisions: "Reordenar decisiones",
  eventsMoveUp: "Subir",
  eventsMoveDown: "Bajar",
  eventsAddDecision: "Agregar una decisión",
  eventsEventStatusReopen: "Este evento está {status}. Reábrelo para seguir decidiendo.",
  eventsHowWeGotHere: "Cómo llegamos aquí",
  eventsSeeAll: "Ver todo",
  eventsMarkDone: "Marcar este evento como terminado",
  eventsReopenEvent: "Reabrir este evento",
  eventsEditTitle: "Editar evento",
  eventsFieldName: "Nombre",
  eventsStartsHintEdit: "Borra ambas para dejar las fechas sin definir.",
  eventsSaveChanges: "Guardar cambios",
  eventsDeleteTitle: "Eliminar este evento",
  eventsDeleteWarning: "Elimina todas las decisiones, votos y entradas del registro que contiene. No hay vuelta atrás. Si prefieres, márcalo como terminado para conservar el registro.",
  eventsDeleteConfirm: "Sí, eliminar «{event}» para todos",
  eventsDeleteSubmit: "Eliminar evento",
  eventsLogEntryCount: "{count} entradas",
  eventsLogNewestFirst: "Todo, lo más reciente primero",
  newDecisionHeading: "Nueva decisión",
  decisionstepTiebreak: "Desempate",
  decisionpillWinner: "Ganadora",
  decisionpillToFinal: "A la final",
  decisionvotesFrom: "{votes} de {people}",
  decisionvoteCount: "{count} voto",
  decisionpersonCount: "{count} persona",
  decisionpicksUpToEach: "hasta {cap} cada uno",
  decisionskippedCount: "{count} omitieron",
  decisionskippedNames: "omitieron: {names}",
  decisionprivateVotesNote: "{hidden} de {voters} votaron en privado, así que esta ronda solo muestra los totales.",
  decisionvoterLeft: "alguien que se fue",
  decisionviaCaster: "{name} (por {caster})",
  decisioncasterFallback: "alguien",
  decisioneventClosedNote: "Este evento está {status}, así que la votación está cerrada aquí.",
  decisiondecidedOn: "Decidido {date}",
  decisioneventDatesSet: "Estas son ahora las fechas del evento.",
  decisioncopyForMessenger: "Copiar para Messenger",
  decisioncopyDecidedLine: "Decidido: {outcome}{tally}.",
  decisionreopenChangedMinds: "¿Cambiaron de opinión? Reabre la última ronda",
  decisionsetAsideNote: "Esta decisión se dejó de lado.",
  decisionbringItBack: "Recuperarla",
  decisiondeleteForGood: "Eliminar definitivamente…",
  decisiondeleteConfirmVotes: "Eliminar esta decisión y sus votos definitivamente.",
  decisiondeleteDecision: "Eliminar decisión",
  decisionideasSoFar: "Ideas hasta ahora",
  decisionideaCount: "{count} idea",
  decisionnoIdeasYet: "Aún no hay ideas. Sé el primero.",
  decisionsomeoneFallback: "Alguien",
  decisionpersonsIdea: "idea de {name}",
  decisionanonymousIdea: "Idea anónima",
  decisiongotAllIdeas: "¿Ya están todas las ideas?",
  decisionideasCloseHint: "Las rondas de ideas solo cierran en su fecha límite. Inicia la siguiente ronda cuando la lista se vea completa.",
  decisionstartTheFinal: "Iniciar la final",
  decisionstartTheShortlist: "Iniciar la ronda de finalistas",
  decisionsuggestDates: "Sugiere fechas",
  decisionaddDateRange: "Agrega un rango de fechas",
  decisionariaStart: "Inicio",
  decisionariaEnd: "Fin",
  decisionaddAnIdea: "Agrega una idea",
  decisionaddAnOption: "Agrega una opción",
  decisionlongTextPlaceholder: "Un párrafo: el plan, el lugar, el porqué",
  decisiontitlePlaceholder: "Casa en la playa en Cascais",
  decisionwhyPlaceholder: "¿Por qué? (opcional)",
  decisionsuggestAnonymously: "Sugerir de forma anónima",
  decisionaddButton: "Agregar",
  decisionorganizerCollectingIdeas: "El organizador está recogiendo ideas para esta.",
  decisionstatusVotedHidden: "votó · oculto",
  decisionstatusVoted: "votó",
  decisionstatusSkipped: "omitió",
  decisionstatusNotYet: "todavía no",
  decisionyourVote: "Tu voto",
  decisionvotingFor: "Votando por {name}",
  decisionvotedOfTotal: "{voted} de {total} votaron",
  decisionwaitingOn: "esperando a {names}",
  decisionideasCloseNote: "Las ideas {closes}.",
  decisionchangeMindNote: "Puedes cambiar de opinión hasta que cierre la ronda. {closes}, o en cuanto todos hayan votado.",
  decisioncopyAddIdeas: "Agrega tus ideas, {closes}:",
  decisioncopyVote: "{round}. Vota, {closes}:",
  decisioncopyStillWaiting: "Aún esperando a {names}.",
  nudgeStillWaiting: "Aún esperando a {names} — voten antes de {deadline}: {link}",
  nudgePersonLink: "{name}: {link}",
  nudgeOpenInBrowser: "Ábrelo en Safari/Chrome — el navegador de Messenger puede bloquear el inicio de sesión.",
  decisiontieHeading: "Hay empate",
  decisiontieEndedLevel: "{options} quedaron empatadas.",
  decisiontiedJoinAnd: "y",
  decisiontieOrganizerHint: "Haz una ronda más entre ellas, o simplemente decídelo.",
  decisiontieMemberHint: "El organizador desempatará.",
  decisiontiebreakRound: "Ronda de desempate",
  decisionjustTake: "Quédate con {option}",
  decisionnotEnoughVotes: "No hay suficientes votos",
  decisiontimeRanOut: "Se acabó el tiempo con {turnout} de {members} votando.",
  decisionnoQuorumOrganizerHint: "No se decidió nada. Dale más tiempo, elige al que va ganando o déjalo de lado.",
  decisionnoQuorumMemberHint: "Aún no se decidió nada. El organizador le dará más tiempo o lo decidirá.",
  decisiongiveMoreTime: "Dale más tiempo",
  decisiongoWith: "Elige {option}",
  decisionsetAside: "Dejar de lado",
  decisionnothingToVote: "Nada que votar.",
  decisionnoIdeasCameIn: "No llegaron ideas antes de que cerrara la ronda.",
  decisionclosedNoResult: "La ronda cerró sin resultado.",
  decisionreopenOrSetAsideHint: "Reabre la última ronda o deja de lado esta decisión.",
  decisionorganizerCanReopen: "El organizador puede reabrirla.",
  decisionreopenLastRound: "Reabrir la última ronda",
  decisionhowItWent: "Cómo quedó",
  decisionearlierRounds: "Rondas anteriores",
  decisionroundClosed: "{round} cerrada",
  decisioncloseEveryoneVoted: "todos votaron, así que cerró antes",
  decisioncloseDeadline: "se acabó el tiempo",
  decisioncloseNoQuorum: "se acabó el tiempo, votaron muy pocos",
  decisioncloseByOrganizer: "cerrada por el organizador",
  decisionideasCameIn: "Llegaron {ideas}.",
  decisionshowMyHand: "Mostrar mi voto",
  decisionshowHand: "Mostrar el voto de {name}",
  decisionorganizerLabel: "Organizador",
  decisioncloseRoundNow: "Cerrar esta ronda ahora",
  decisionreopenRoundN: "Reabrir la ronda {number}",
  decisionrenameLabel: "Cambiar nombre",
  decisionsaveTitle: "Guardar título",
  decisionremoveOptionLabel: "Quitar una opción",
  decisionremove: "Quitar",
  decisionfixOptionLabel: "Corregir una opción",
  decisionariaTitle: "Título",
  decisionnotePlaceholder: "Nota (opcional)",
  decisionsaveOption: "Guardar opción",
  decisionjustCallIt: "Decídelo tú",
  decisiondecide: "Decidir",
  decisionsetThisAside: "Dejar de lado esta decisión",
  decisiondeleteThisDots: "Eliminar esta decisión…",
  decisiondeleteConfirmAll: "Eliminarla junto con todos sus votos definitivamente.",
  decisionorganizerFooter: "Estas opciones son para ti y para quien hizo la pregunta. Todo lo que pasa aquí queda registrado en el historial del evento.",
  decisionpillAskedAnonymously: "Preguntado de forma anónima",
  familybackHome: "Inicio",
  familyintroSubtitle: "Todos en este grupo pueden votar en sus eventos.",
  familyinviteLinkLabel: "Enlace de invitación",
  familyshareTitle: "Únete a {family} en {brand}",
  familyshareText: "Vota con nosotros en {brand}",
  familyinviteJoinNote: "Cualquiera con el enlace puede unirse después de iniciar sesión.",
  familyrotateInvite: "Crear un enlace nuevo (el anterior deja de funcionar)",
  familymembersHeading: "Miembros",
  familyseatCount: "{count} lugares",
  familyyouSuffix: " (tú)",
  familyroleOrganizer: "Organizador",
  familyroleProxyDesc: "Sin cuenta · alguien vota por ese lugar",
  familyroleMember: "Miembro",
  familymakeOrganizer: "Hacer organizador",
  familymakeMember: "Hacer miembro",
  familyremove: "Quitar",
  familyproxyPill: "delegado",
  familyrenameToggle: "Cambiar nombre",
  familynameFieldAria: "Nombre",
  familysaveMember: "Guardar",
  familyvotePrivacyToggle: "Privacidad del voto",
  familyprivacyStatusMineHidden: "Tus votos empiezan ocultos.",
  familyprivacyStatusMineShown: "Tus votos se muestran con tu nombre.",
  familyprivacyStatusOtherHidden: "Los votos de {name} empiezan ocultos.",
  familyprivacyStatusOtherShown: "Los votos de {name} se muestran con su nombre.",
  familyprivacyExplain: "Los votos ocultos se cuentan y se registran igual con el nombre. Si alguien los oculta, esa ronda muestra solo los totales. Puedes mostrar tu voto en cualquier decisión.",
  familyprivacyToggleMineShow: "Mostrar mis votos con mi nombre",
  familyprivacyToggleMineHide: "Ocultar mis votos por defecto",
  familyprivacyToggleOtherShow: "Mostrar los votos de {name} con su nombre",
  familyprivacyToggleOtherHide: "Ocultar los votos de {name} por defecto",
  familyproxyManagerToggle: "Quién vota por este lugar",
  familyhandToAria: "Pasar a",
  familyhandOver: "Pasar",
  familyaddProxyLabel: "Agregar a alguien sin teléfono",
  familyaddProxyHint: "Un niño o un abuelo. Tú emites su voto desde tu pantalla y cuenta igual que el de los demás. Hasta cuatro por organizador.",
  familyaddProxyPlaceholder: "Lucía",
  familyaddSeat: "Agregar un lugar",
  familynonOrganizerNote: "Los organizadores agregan lugares para niños y familiares sin cuenta, y pueden hacer organizador a otro adulto.",
  familyleave: "Salir de este grupo",
  familyrenameFamilyLabel: "Cambiar el nombre del grupo",
  familysaveName: "Guardar nombre",
  familydeleteToggle: "Eliminar este grupo…",
  familydeleteConfirm: "Eliminar {family} y todos sus eventos, decisiones y votos. Esto no se puede deshacer.",
  familydeleteButton: "Eliminar todo el grupo",
  familynewTitle: "¿Quiénes deciden juntos?",
  familynewSubtitle: "Crea tu primer grupo y luego envíale a todos un solo enlace de invitación.",
  familynameFieldLabel: "Nombre del grupo",
  familynamePlaceholder: "Los García",
  familystartButton: "Crear el grupo",
  familyjoinCodeLabel: "¿Tienes un código de invitación?",
  familyjoinCodeHint: "Es la última parte del enlace de invitación que alguien te envió.",
  familyjoinCodePlaceholder: "abcd2345",
  familyjoinButton: "Unirte a un grupo",
  pubMetaInviteTitle: "Invitación",
  pubMetaJoinFamilyTitle: "Únete a {family} en {brand}",
  pubMetaInviteBrandTitle: "Invitación · {brand}",
  pubMetaJoinDescription: "{count} personas dentro. Inicia sesión con Google, Apple o Facebook para votar con ellos.",
  pubMetaInviteInvalidDescription: "Este enlace de invitación ya no es válido.",
  pubInvalidTitle: "Ese enlace de invitación no es válido.",
  pubInvalidBody: "Puede que lo hayan reemplazado. Pídele uno nuevo a quien te lo envió.",
  pubGoToYourFamily: "Ir a tus grupos",
  pubHome: "Inicio",
  pubInvitedToJoin: "Te invitaron a unirte a",
  pubPeopleIn: "{count} personas dentro",
  pubInAppBrowserHint: "El inicio de sesión no funciona dentro de Messenger. Abre este enlace en Safari o Chrome y vuelve.",
  pubContinueSocial: "Continuar con Google, Apple o Facebook",
  pubImNewHere: "Soy nuevo aquí",
  pubNoPasswords: "Sin contraseñas. Solo guardamos tu nombre y foto para que la familia sepa quién votó.",
  pubJoiningPending: "Uniéndote…",
  pubJoinAsName: "Unirte como {name}",
  pubMetaSummaryTitle: "Resumen",
  pubMetaDecidedCount: "{decided} de {total} decididas",
  pubMetaOpenCount: "{count} abiertas",
  pubMetaDecidedTitle: "{event} · lo que decidimos",
  pubLinkDead: "Este enlace ya no lleva a ninguna parte.",
  pubUpdatedTime: "Actualizado {time}",
  pubDecidedHeading: "Lo que decidimos",
  pubReadOnlyLink: "{family} · enlace de solo lectura",
  pubDatesTBD: "Fechas por decidir",
  pubPeopleCount: "{count} personas",
  pubNightsCount: "{count} noche",
  pubNoDecisions: "Aún no hay decisiones.",
  pubSetAside: "Dejada de lado",
  pubGatheringIdeas: "Reuniendo ideas",
  pubWaitingOrganizer: "Esperando al organizador",
  pubOnlyFamilyVotes: "Solo la familia puede votar",
  pubDecidedToGo: "{decided} decididas · faltan {remaining}",
  pubOpenAndVote: "Ábrelo y vota",
  pubJoinToVote: "Únete a {family} para votar",
  pubHowWeGotHere: "Cómo llegamos aquí",
  cmppickOne: "Elige una",
  cmppickUpTo: "Elige hasta {max}",
  cmpchangeVote: "Cambiar mi voto · {count} elegidas",
  cmpcastVote: "Emitir mi voto · {count} elegidas",
  cmpshowMore: "Ver más",
  cmpshowLess: "Ver menos",
  cmphideVote: "Ocultar mi voto",
  cmphideVoteHint: "Igual queda registrado con tu nombre, solo que no se muestra a la familia. Si alguien lo oculta, esta ronda muestra solo los conteos.",
  cmpskipDone: "Omitido · lo que decidan entre todos",
  cmpskip: "Omitir esta · lo que decidan entre todos",
  cmptonight: "Esta noche",
  cmponeDay: "1 día",
  cmpthreeDays: "3 días",
  cmponeWeek: "1 semana",
  cmpround1Closes: "La ronda 1 cierra",
  cmptonightHint: "8 de la noche en tu horario. Las rondas siguientes tienen un día cada una.",
  cmpdeadlineHint: "Las rondas siguientes tienen lo mismo. Una ronda también cierra en cuanto todos hayan votado u omitido.",
  cmpformatHintText: "Una línea corta cada una.",
  cmpformatHintLongText: "Un párrafo cada una: un plan, un lugar, el porqué.",
  cmpformatHintDate: "Rangos de fechas. La ganadora puede fijar las fechas del evento.",
  cmpplanBodyQuick: "Una ronda. La cena de esta noche.",
  cmpplanBodyShortlist: "Dos rondas. Reduce las opciones y luego elige.",
  cmpplanBodyIdeas: "Tres rondas. Primero junta ideas.",
  cmpcountHintIdeas: "¿Empiezas con ideas? Deja esto vacío y cada quien agrega las suyas.",
  cmpcountHintExactly: "Exactamente {min}.",
  cmpcountHintAtLeast: "Al menos {min}.",
  cmpcountHintPicks: " Con {count} opciones cada quien elige hasta {picks}.",
  cmptwoOptions: "Las dos opciones",
  cmpoptionYes: "Sí",
  cmpoptionNo: "No",
  cmpyesNo: "Sí / No",
  cmpoptionsOnePerLine: "Opciones, una por línea",
  cmpoptionsPlaceholderText: "Departamento en Alfama\nCasa de playa en Cascais\nHotel cerca de Belém",
  cmpoptionsAParagraphEach: "Opciones, un párrafo cada una",
  cmpoptionPlaceholderLong: "Departamento en Alfama. Se llega a pie, cerca del tranvía, y la terraza nos acomoda a todos para cenar.",
  cmpdateRangesToChoose: "Rangos de fechas para elegir",
  cmpdateRangeStart: "{label} inicio",
  cmpdateRangeEnd: "{label} fin",
  cmpoptionN: "Opción {n}",
  cmpwhatDeciding: "¿Qué vamos a decidir?",
  cmptitlePlaceholder: "¿Dónde nos quedamos?",
  cmpsectionFormat: "Formato",
  cmpsectionType: "Tipo",
  cmptypeHintAb: "Dos opciones, elige una. Se resuelve en una ronda.",
  cmptypeHintSingle: "Elige una entre varias.",
  cmptypeHintMulti: "Cada quien elige hasta {picks}; gana la más elegida.",
  cmpeachPersonPicks: "Cada persona elige hasta",
  cmponeRoundAb: "Una ronda: A o B se resuelve en un solo voto.",
  cmpsectionRounds: "Rondas",
  cmptoggleAddIdeasTitle: "Cualquiera puede agregar ideas",
  cmptoggleAddIdeasBody: "Desactívalo para dejarlo solo para ti",
  cmptoggleWinnerDatesTitle: "La ganadora fija las fechas del evento",
  cmptoggleWinnerDatesBody: "El rango ganador se convierte en las fechas del evento",
  cmptoggleAnonTitle: "Preguntar de forma anónima",
  cmptoggleAnonBody: "Tu nombre no aparece en la pregunta ni en sus opciones. Igual queda registrado.",
  cmpstartingPending: "Empezando…",
  cmpstartRound1Ideas: "Empezar la ronda 1 · juntar ideas",
  cmpstartRound1: "Empezar la ronda 1",
  cmpcopyForMessenger: "Copiar para Messenger",
  cmpcopied: "Copiado",
  cmptextToCopy: "Texto para copiar",
  cmpcopyLink: "Copiar enlace",
  cmpcopyThisLinkPrompt: "Copia este enlace",
  cmplinkCopiedPaste: "Enlace copiado. Pégalo en Messenger.",
  cmpshare: "Compartir",
  uibackLabel: "Atrás",
  fmtclosingNow: "cierra ahora",
  fmtclosesInMinutes: "cierra en {n} min",
  fmtclosesInHours: "cierra en {n}h",
  fmtclosesAt: "cierra {when}",
  fmtclosesInDays: "cierra en {n} días",
  fmtjustNow: "ahora mismo",
  fmtMinutesAgo: "hace {n} min",
  fmtHoursAgo: "hace {n}h",
  fmtDaysAgo: "hace {n}d",
  fmtnightsCount: "{n} noche",
  fmtdateRangeTitle: "{range} · {nights}",
  errFamnameFamilyRequired: "Ponle un nombre al grupo.",
  errFaminviteCodeInvalid: "Ese código de invitación no parece correcto.",
  errFaminviteLinkExpired: "Ese enlace de invitación ya no es válido. Pide uno nuevo.",
  errFamorganizerOnlyAddSeat: "Solo un organizador puede agregar un lugar para alguien. Pídele que te haga organizador.",
  errFamnamePersonRequired: "Ponle un nombre.",
  errFamduplicateNameAddInitial: "Ya hay un {name} aquí. Agrega la inicial del apellido.",
  errFamproxyLimitReached: "Puedes votar por hasta {max} personas. Pídele a otro adulto que agregue a los demás.",
  errFamnotProxySeat: "Ese lugar no es un lugar delegado.",
  errFamremoveSeatNotAllowed: "Solo quien lo agregó, o un organizador, puede quitar un lugar.",
  errFamorganizerOnlyRemovePeople: "Solo un organizador puede quitar personas.",
  errFampersonNotInFamily: "Esa persona no está en este grupo.",
  errFamcannotRemoveSelf: "No puedes quitarte a ti mismo.",
  errFamcannotRemoveOrganizer: "Los organizadores no se pueden quitar aquí.",
  errFamorganizerOnlyGeneric: "Solo un organizador puede hacer eso.",
  errFamorganizerNeedsAccount: "Solo alguien con una cuenta puede ser organizador.",
  errFamorganizerOnlyChangeInvite: "Solo un organizador puede cambiar el enlace de invitación.",
  errFammakeOrganizerBeforeLeaving: "Haz organizador a otra persona antes de irte.",
  errFamnotAnOrganizer: "Esa persona no es organizadora.",
  errFamneedOneOrganizerDemote: "Primero haz organizador a otra persona: un grupo necesita uno.",
  errFamorganizerOnlyMoveSeat: "Solo un organizador puede mover un lugar.",
  errFamhandToOrganizer: "Pásalo a otro organizador.",
  errFamorganizerOnlyDeleteFamily: "Solo un organizador puede eliminar el grupo.",
  errFamconfirmDeleteRequired: "Marca la casilla para confirmar que quieres eliminar todo.",
  errFamrenameNotAllowed: "Puedes cambiar tu propio nombre; un organizador puede cambiar el de cualquiera.",
  errFamduplicateName: "Ya hay un {name} aquí.",
  errFamprivacyNotAllowed: "Solo esa persona, o quien vota por ella, puede cambiar esto.",
  errDecEventClosedAddDecisions: "Este evento está cerrado. Vuelve a abrirlo para agregar decisiones.",
  errDecTitleRequired: "¿Qué vamos a decidir? Ponle un título.",
  errDecDeadlineInvalid: "Esa fecha límite no parece correcta.",
  errDecAbJustTwo: "A o B son solo dos opciones. Usa opción múltiple si quieres más.",
  errDecTooManyOptions: "Demasiadas opciones.",
  errDecDateInvalid: "Una de las fechas no parece correcta.",
  errDecEndBeforeStart: "Una fecha de término es anterior a su fecha de inicio.",
  errDecPickDatesFirst: "Elige primero las fechas.",
  errDecTypeIdeaFirst: "Escribe primero la idea.",
  errDecDecisionClosed: "Esta decisión está cerrada.",
  errDecEventClosed: "Este evento está cerrado.",
  errDecAbKeepsTwoOptions: "Esta es una pregunta A o B, así que se queda con sus dos opciones.",
  errDecNoRoundOpenNow: "Ahora mismo no hay ninguna ronda abierta.",
  errDecNoAddDuringFinal: "No se pueden agregar opciones durante la ronda final. Vuelve a abrir la ronda anterior.",
  errDecOnlyOrganizerAddShortlist: "Solo el organizador puede agregar opciones una vez que empezó la ronda de finalistas.",
  errDecOrganizerCollectingIdeas: "El organizador está juntando ideas para esta decisión.",
  errDecIdeaAlreadyListed: "Esa idea ya está en la lista.",
  errDecAlreadySettled: "Esta decisión ya está resuelta.",
  errDecCantVoteFromSeat: "No puedes votar desde ese lugar.",
  errDecCantActFromSeat: "No puedes hacer eso desde este lugar.",
  errDecNoVoteIdeasRound: "Nadie vota durante la ronda de ideas.",
  errDecPickOneOrSkip: "Elige al menos una, u omite.",
  errDecRoundJustClosed: "Esa ronda acaba de cerrarse.",
  errDecOptionNoLongerRunning: "Una de esas opciones ya no está en juego.",
  errDecPickOne: "Elige una.",
  errDecPickUpTo: "Elige hasta {cap}.",
  errDecOnlyOrganizerOrAsker: "Solo el organizador, o quien hizo esta pregunta, puede hacer eso.",
  errDecNoRoundOpen: "No hay ninguna ronda abierta.",
  errDecNoRoundToExtend: "No hay ninguna ronda abierta para extender.",
  errDecNothingToReopen: "Todavía no hay nada que reabrir.",
  errDecOnlyLastClosedReopen: "Solo se puede reabrir la última ronda cerrada.",
  errDecAlreadySettledReopen: "Esta decisión ya está resuelta. Vuelve a abrirla primero.",
  errDecOptionNotRunning: "Esa opción no está en juego.",
  errDecNoTieToBreak: "No hay ningún empate que desempatar.",
  errDecAbKeepsTwoFixInstead: "Una pregunta A o B se queda con sus dos opciones. Mejor edita una.",
  errDecRemoveOnlyWhileOpen: "Las opciones solo se pueden quitar mientras hay una ronda abierta.",
  errDecNoRemoveDuringFinal: "No se pueden quitar opciones durante la ronda final. Vuelve a abrir la ronda anterior.",
  errDecGiveTitle: "Ponle un título.",
  errDecTickToDelete: "Marca la casilla para eliminar esta decisión de forma definitiva.",
  errDecNotSetAside: "Esta decisión no está apartada.",
  errDecNoRoundToBringBack: "No hay ninguna ronda que recuperar.",
  errDecGiveOptionTitle: "Ponle un título a la opción.",
  errDecOptionNotHere: "Esa opción no está aquí.",
  errDecOptionNameTaken: "Otra opción ya tiene ese nombre.",
  errDecShowHandAfterClose: "Puedes descubrir tu voto una vez que la ronda haya cerrado.",
  errDecNotYourSeat: "Ese no es tu lugar.",
  errDecNounOptions: "opciones",
  errDecNounDateRanges: "rangos de fechas",
  errDecAbNeedsTwo: "A o B necesita exactamente dos {noun} diferentes.",
  errDecShortlistNeedsMin: "Una ronda de finalistas necesita al menos {count} {noun}, o usa un voto rápido.",
  errDecMultiNeedsMin: "«Elegir varias» necesita al menos {count} {noun}, o cambia a opción múltiple.",
  errDecQuickNeedsMin: "Un voto rápido necesita al menos {count} {noun}.",
  errDecOnePerLine: ", una por línea",
  errDecActorSomeone: "Alguien",
  errDecQuickVoteLabel: "voto rápido",
  errDecRoundsCount: "{count} rondas",
  errDecLogOpened: "{actor} abrió «{title}» ({summary}).",
  errDecLogSuggested: "{actor} sugirió «{title}».",
  errDecLogProxyVoted: "{voter} votó por {seat}.",
  errDecLogExtended: "{actor} le dio más tiempo a la ronda {number}.",
  errDecLogReopened: "{actor} volvió a abrir la ronda {number}{clearedOutcome}{votesAgain}.",
  errDecReopenClearedOutcome: " y borró el resultado",
  errDecReopenVotesAgain: "; todos votan de nuevo",
  errDecLogDecided: "{title} decidido: {option}. {actor} lo decidió.",
  errDecLogTiebreak: "{actor} empezó un desempate entre {options}.",
  errDecAndJoiner: " y ",
  errDecAnOption: "una opción",
  errDecLogSetAside: "{actor} dejó «{title}» de lado.",
  errDecLogRemoved: "{actor} quitó «{option}».",
  errDecLogRenamed: "{actor} cambió el nombre de «{oldTitle}» a «{newTitle}».",
  errDecLogOptionChanged: "{actor} cambió «{oldTitle}» por «{newTitle}».",
  errDecLogBroughtBack: "{actor} recuperó «{title}».",
  errDecEventNameRequired: "Ponle un nombre al evento.",
  errDecEventDateInvalid: "Esa fecha no parece correcta.",
  errDecEventEndBeforeStart: "La fecha de término es anterior a la de inicio.",
  errDecEventGone: "Ese evento ya no existe.",
  errDecOnlyOrganizerChange: "Solo el organizador puede cambiar esto.",
  errDecOnlyOrganizerEdit: "Solo el organizador puede editar esto.",
  errDecOnlyOrganizerDeleteEvent: "Solo un organizador puede eliminar un evento.",
  errDecTickToDeleteEvent: "Marca la casilla para confirmar que quieres eliminarlo.",
  errDecLogEventStarted: "{actor} empezó {title}.",
  errDecLogEventUpdated: "{actor} {changes}.",
  errDecChangeRenamedTo: "le cambió el nombre a «{title}»",
  errDecChangeSetDates: "definió las fechas: {startsOn}{endRange}",
  errDecDateToRange: " a {endsOn}",
  errDecChangeClearedDates: "quitó las fechas",

  // engine + format labels
  enginePlanQuick: "Voto rápido",
  enginePlanShortlistFinal: "Preselección y final",
  enginePlanIdeasShortlistFinal: "Ideas, preselección, final",
  engineFormatText: "Texto",
  engineFormatLongText: "Texto largo",
  engineFormatDate: "Fechas",
  engineVoteTypeAb: "A o B",
  engineVoteTypeSingle: "Opción múltiple",
  engineVoteTypeMulti: "Elegir varias",
  engineRoundIdeas: "Ideas",
  engineRoundShortlist: "Preselección",
  engineRoundFinal: "Final",
  engineRoundTiebreak: "Desempate",
  engineRoundQuickVote: "Voto rápido",
  engineRoundNofM: "Ronda {number} de {total} · {label}",
  engineInstructionIdeas: "Aporta ideas. Todavía nadie vota.",
  engineInstructionPickOne: "Elige una.",
  engineInstructionPickUpTo: "Elige hasta {max}.",
  engineInstructionShortlist: "{picks} Las {advanceCount} con más votos pasan a la final.",
  engineInstructionFinal: "{picks} Gana la más votada.",
  fmtClosingNow: "cierra ahora",
  fmtClosesInMin: "cierra en {n} min",
  fmtClosesInHours: "cierra en {n}h",
  fmtClosesInDays: "cierra en {n} días",
  fmtClosesWhen: "cierra {when}",
  fmtDeadlineInMin: "{n} min",
  fmtDeadlineInHours: "{n}h",
  fmtJustNow: "ahora mismo",
  fmtMinAgo: "hace {n} min",
  fmtNightSingular: "{count} noche",
  fmtNightPlural: "{count} noches",
  mgroupYourGroups: "Tus grupos",
  mgroupGroupLabel: "Grupo",
  mgroupManagePeople: "Gestionar personas",
  mgroupNewOrJoin: "Crear o unirte a un grupo",
  familyAddFromOtherGroups: "Agregar desde tus otros grupos",
  familyAddFromOtherGroupsHint: "Personas con las que ya compartes un grupo. Al agregarlas obtienen un lugar aquí de inmediato, sin enlace de invitación.",
  familyInGroups: "En {groups}",
  familyAddPersonButton: "Agregar",
  familyAddGroupTitle: "Agregar un grupo",
  familyAddGroupSubtitle: "Crea un grupo nuevo o únete a uno con un código de invitación. Puedes cambiar entre tus grupos cuando quieras.",
  familyCreateGroupButton: "Crear grupo",
  errFamGroupGone: "Ese grupo ya no existe.",
  errFamNotInGroup: "No estás en ese grupo.",
  errFamOrganizerOnlyAddPeople: "Solo un organizador puede agregar personas.",
  errFamAlreadyHere: "Ya estás aquí.",
  errFamShareGroupToAdd: "Solo puedes agregar a alguien con quien ya compartes un grupo.",
  errFamPersonUnreachable: "Ya no se puede acceder a esa persona.",
  errFamOrganizerOnlyRenameGroup: "Solo un organizador puede cambiar el nombre del grupo.",

  feedbackEntryLink: "Enviar comentarios",
  feedbackBackHome: "Inicio",
  feedbackTitle: "Enviar comentarios",
  feedbackSubtitle: "Una idea, un error o algo que te gustaría que funcionara distinto. Si lo tomamos, se convierte en una incidencia pública que podemos seguir, publicada sin tu nombre.",
  feedbackKindLabel: "¿De qué tipo?",
  feedbackKindBug: "Algo no funciona",
  feedbackKindIdea: "Una idea",
  feedbackKindOther: "Otra cosa",
  feedbackMessageLabel: "Tus comentarios",
  feedbackMessagePlaceholder: "¿Qué cambiarías?",
  feedbackPrivacyNote: "Por favor, no incluyas nombres, correos ni enlaces: esto se publica sin tu nombre, y los datos personales y enlaces se eliminan automáticamente.",
  feedbackSubmit: "Enviar",
  feedbackSubmitPending: "Enviando…",
  feedbackSentTitle: "Gracias, recibido.",
  feedbackSentBody: "Leemos todos. Si lo tomamos, se convierte en una incidencia pública, nunca con tu nombre.",
  feedbackSendAnother: "Enviar otro",
  feedbackReviewLinkOwner: "Revisar la cola",
  feedbackReviewTitle: "Cola de comentarios",
  feedbackReviewSubtitle: "Lee el texto exacto, edítalo si hace falta y publícalo de forma anónima en el rastreador. Aquí nada es público todavía.",
  feedbackReviewEmpty: "Nada en espera. Los comentarios nuevos llegan aquí para revisarse antes de publicarse.",
  feedbackReviewNotConnected: "GitHub no está conectado, así que aún no se puede publicar nada. Define GITHUB_FEEDBACK_TOKEN y GITHUB_FEEDBACK_REPO para activarlo.",
  feedbackReviewFrom: "De {who}",
  feedbackReviewInternal: "Solo para tu revisión: nunca se publica en la incidencia.",
  feedbackReviewEditHint: "Edítalo antes de publicar si hay que recortar algo. Los enlaces y datos personales se vuelven a eliminar al publicar.",
  feedbackReviewApprove: "Publicar en GitHub",
  feedbackReviewApprovePending: "Publicando…",
  feedbackReviewReject: "Rechazar",
  feedbackReviewPostedBanner: "Publicado en GitHub.",
  feedbackReviewRejectedBanner: "Rechazado: no se publicará.",
  feedbackReviewFailedNote: "El último intento de publicarlo falló. Inténtalo de nuevo.",
  feedbackReviewRecentLabel: "Gestionado recientemente",
  feedbackReviewPostedPill: "Publicado",
  feedbackReviewRejectedPill: "Rechazado",
  feedbackReviewViewIssue: "Ver incidencia n.º {number}",
  errFeedbackTooShort: "Añade un poco más de detalle primero.",
  errFeedbackTooMany: "Son muchos comentarios por un día; inténtalo mañana.",
  errFeedbackGone: "Ese elemento ya no está en la cola.",
  errFeedbackNotConnected: "GitHub no está conectado, así que esto aún no se puede publicar.",
  errFeedbackPostFailed: "No se pudo publicar en GitHub ahora mismo. Se guardó; inténtalo de nuevo.",
  homeCopyNudge: "Copiar recordatorio",
  homeDecidedLink: "Decidido",
  decidedTitle: "Lo que decidimos",
  decidedEmpty: "Nada decidido todavía. Las decisiones resueltas se juntan aquí a medida que la familia las toma.",
  decidedInEvent: "en {event}",
  trailWon: "ganó {winner}–{runnerUp}",
  eventsQuietTitle: "Sin novedades",
  eventsQuietBody: "No ha pasado nada aquí en {weeks} semanas. ¿Lo cerramos o seguimos decidiendo?",
  decisionGridTitle: "Quién puede en cada fecha",

  errDecLogAskedAgain: "{actor} volvió a preguntar «{title}».",
  errDecLogEventStartedFrom: "{actor} creó este evento a partir de «{title}».",
  eventsCopyTitle: "{title} (copia)",
  decisionAskAgain: "Preguntar otra vez",
  decisionUndo: "Deshacer",
  decisionAddToCalendar: "Agregar al calendario",
  decisionOpenInMaps: "Abrir en Maps",
  eventsShareLinksTitle: "Compartir",
  eventsRotateShareLink: "Crear un nuevo enlace",
  eventsRotateShareHint: "El enlace de solo lectura anterior deja de funcionar. Úsalo si se filtró.",
  eventsDuplicate: "Duplicar como nuevo evento",
  eventsDuplicateHint: "Copia las decisiones y sus opciones como una lista nueva, apartadas para que abras cada una cuando quieras. No se copian los votos.",

  cmprankedFinalTitle: "Ronda final por orden",
  cmprankedFinalBody: "En la final, cada quien ordena las opciones; la más baja se elimina hasta que una tenga mayoría.",
  cmprankEmpty: "Toca las opciones en tu orden: la favorita primero.",
  cmprankChoiceHint: "Toca para ordenar; toca una ya ordenada para quitarla.",
  decisionRankedNote: "Contado por segunda vuelta instantánea: la opción más baja se elimina hasta que una tenga mayoría.",
  engineInstructionRankedFinal: "Ordénalas. La más baja se elimina hasta que una tenga mayoría.",
  cmpadultsOnlyTitle: "Deciden los adultos",
  cmpadultsOnlyBody: "Los asientos de los niños pueden seguir la decisión, pero no cuentan aquí.",
  decisionAdultsPill: "Deciden los adultos",
  decisionAdvisorySeat: "Esta es para los adultos. {name} puede seguirla, pero su voto no cuenta.",
  errDecAdultsOnlySeat: "Esta decisión es para adultos, así que ese asiento no puede votar.",

  familyGuestPill: "Invitado",
  familyGuestToggle: "Acceso de invitado",
  familyGuestExplain: "Una visita para un solo evento. Vota y cuenta como cualquiera mientras está; quita a todos los invitados de un toque cuando termine el evento.",
  familyGuestMark: "Marcar como invitado",
  familyGuestUnmark: "Ya no es invitado",
  familyRemoveGuests: "Quitar a todos los invitados ({count})",
  errFamOrganizerOnlyGuests: "Solo un organizador puede gestionar invitados.",
  errFamGuestNotOrganizer: "Un organizador no puede ser invitado.",

  familyNamedSeatsLabel: "Votar sin iniciar sesión",
  familyNamedSeatsExplain: "Para familiares en Messenger o quien no tenga cuenta de Google o Apple. Cada persona recibe un enlace personal; toca su nombre una vez y luego vota desde ese enlace.",
  familyNamedSeatsOn: "Desactivar votación por enlace",
  familyNamedSeatsOff: "Activar votación por enlace",
  familyAddLinkSeatLabel: "Añadir un lugar con enlace",
  familyAddLinkSeatHint: "Crea un enlace personal /p/ que puedes enviar por mensaje. No necesitan cuenta.",
  familyAddLinkSeatPlaceholder: "Abuela",
  familyAddLinkSeatButton: "Añadir lugar + enlace",
  familyPersonalLinkLabel: "Enlace personal de voto",
  familyPersonalLinkShareTitle: "Enlace de voto de {name} en {brand}",
  familyPersonalLinkShareText: "Este enlace es solo para {name}.",
  familyRotatePersonalLink: "Crear un enlace nuevo (el anterior deja de funcionar)",
  familyRevokePersonalLink: "Quitar lugar",
  familyMessengerOptInExplain: "Este enlace de Messenger conecta el Messenger de este lugar al grupo. Caduca pronto — envíalo solo a esa persona.",
  familyMessengerOptInMint: "Crear enlace de Messenger",
  familyMessengerOptInRefresh: "Crear un enlace de Messenger nuevo",
  familyMessengerOptInPending: "Creando enlace…",
  familyMessengerOptInExpiresPrefix: "Caduca",
  errFamMessengerOptInUnavailable: "Los enlaces de Messenger aún no están disponibles en este despliegue.",
  errFamMessengerOptInForbidden: "Solo un organizador puede crear un enlace de Messenger.",
  errFamMessengerOptInNotFound: "Ese lugar no está disponible para un enlace de Messenger.",
  familyroleLinkSeat: "vota por enlace",
  seatVotingAs: "Votas como {name}.",
  seatNotYou: "¿No eres tú?",
  seatHomeTitle: "Tus votaciones",
  seatHomeEmpty: "Ahora no hay nada que hacer. Vuelve cuando alguien abra una ronda.",
  seatClaimTitle: "Votar como {name}",
  seatClaimBody: "Este enlace es solo para ti. Toca abajo para abrir tu papeleta en este teléfono.",
  seatClaimButton: "Soy {name}",
  seatClaimPending: "Abriendo…",
  seatNeedLinkTitle: "Necesitas un enlace personal",
  seatNeedLinkBody: "Pide a quien administra el grupo que te envíe tu enlace de voto. Parece /p/…",
  pubMetaPersonalLinkTitle: "Tu enlace de voto",
  errFamOrganizerOnlyLinkSeats: "Solo un organizador puede gestionar lugares con enlace.",
  errFamLinkSeatsOff: "Activa primero la votación por enlace.",
  errFamLinkSeatNameRequired: "Escribe un nombre para este lugar.",
  errFamNotLinkSeat: "Ese lugar no es de enlace.",
  errSeatLinkInvalid: "Ese enlace de voto ya no es válido. Pide uno nuevo.",
  logLinkSeatAdded: "{organizer} añadió un lugar con enlace para {name}.",
  logPersonalLinkRotated: "{organizer} creó un enlace de voto nuevo para {name}.",
  logSeatClaimed: "{name} abrió su enlace de voto.",

  decisionRemindLabel: "Enviarme recordatorios",
  decisionRemindOnNote: "Activado: recibirás un correo cuando una ronda esté por cerrar y aún falte gente por votar. Solo tú, nunca la familia.",
  decisionRemindOffNote: "Desactivado. La app nunca escribe a la familia.",
  decisionRemindTurnOn: "Activar recordatorios",
  decisionRemindTurnOff: "Desactivar recordatorios",
  reminderEmailSubject: "Aún esperando en «{title}»",
  reminderEmailBody: "Aún esperando a {waiting} — voten antes de {deadline}: {link}\n\nÁbrelo en Safari/Chrome — el navegador de Messenger puede bloquear el inicio de sesión.",
};

const ptBR: Messages = {
  brandName: "Quórum",
  tagline: "Decisões em família, uma rodada de cada vez.",
  landingLede: "Junte os votos em torno da viagem, do jantar, da festa. Vá afunilando em rodadas. Guarde o que ficou decidido.",
  feature1: "Cada decisão vive dentro do seu evento",
  feature2: "Ideias, finalistas e rodada final: rodadas que se fecham sozinhas",
  feature3: "Um link de volta para o chat da família com o que vocês decidiram",
  inAppHint: "O login não funciona dentro do Messenger. Abra este link no Safari ou Chrome e volte.",
  inAppOpenTitle: "Abrir no Safari ou Chrome",
  inAppHintIos: "1. Toque em ··· no canto superior direito\n2. Toque em Abrir no Safari\n3. Entre por lá e volte para este link",
  inAppHintAndroid: "1. Toque em ⋮ no canto superior direito\n2. Toque em Abrir no Chrome (ou Abrir no navegador)\n3. Entre por lá e volte para este link",
  continueCta: "Continuar com Google, Apple ou Facebook",
  noPasswords: "Sem senhas. Guardamos apenas seu nome e foto para a família saber quem votou.",
  finishSetup: "Concluir a configuração",
  setupHint: "O login é ativado assim que o Clerk estiver conectado.",
  authinAppBrowserNotice: "O login não funciona dentro do Messenger. Abra este link no Safari ou Chrome e volte.",
  authnotFoundTitle: "Essa página não está aqui.",
  authnotFoundBody: "O link pode estar antigo, ou o evento para o qual ele apontava foi removido.",
  authgoToMyFamily: "Ir para meus grupos",
  authhome: "Início",
  homeKindTrip: "Viagem",
  homeKindOuting: "Passeio",
  homeKindMeal: "Refeição",
  homeKindParty: "Festa",
  homeKindEvent: "Evento",
  homeRoundsOpen: "{count} rodadas abertas",
  homeGatheringIdeas: "reunindo ideias",
  homeDecisionsWaiting: "{count} decisões aguardando",
  homeAllSettled: "tudo decidido",
  homeGreeting: "Oi, {name}",
  homePeopleLink: "Pessoas",
  homeNeedsYouLabel: "É com você",
  homeOpenCount: "{count} pendentes",
  homeNothingWaiting: "Nada esperando por você agora.",
  homeReasonTie: "terminou em empate",
  homeReasonNoQuorum: "fechou com poucos votos",
  homeReasonNothing: "fechou sem nada a decidir",
  homeOnYouPill: "Depende de você",
  homeSortItOut: "Resolva",
  homeIdeasWanted: "Buscando ideias",
  homePickUpTo: "escolha até {count}",
  homeAlsoFor: "também por {names}",
  homeVotedCount: "{count} de {total} votaram",
  homeAddedIdeasCount: "{count} de {total} enviaram ideias",
  homeAddIdea: "Adicionar ideia",
  homeVote: "Votar",
  homeSoloTitle: "Por enquanto só tem você",
  homeSoloBody: "Compartilhe o link de convite para a família também poder votar. Você também pode adicionar um lugar para uma criança ou avô na página de Pessoas.",
  homeShareTitle: "Junte-se a {family} no {brand}",
  homeShareText: "Vote com a gente no {brand}",
  homeEventsLabel: "Eventos",
  homeSeePast: "Ver anteriores",
  homeNoEventsTitle: "Ainda não há eventos",
  homeNoEventsBody: "Comece com a próxima coisa que vocês precisam decidir juntos: uma viagem, um aniversário, o jantar de sexta.",
  homeDecidedCount: "{decided} de {total} decididas",
  homeNoDecisions: "Ainda não há decisões · adicione a primeira",
  homePastLabel: "Anteriores",
  homeNewEventAria: "Novo evento",
  homeAlsoVoteFor: "Você também vota por {names}",
  homeErrorTitle: "Algo deu errado.",
  homeErrorBody: "Não deu certo. Tente de novo em um instante; se continuar acontecendo, volte ao início e retorne.",
  homeErrorReference: "Referência {digest}",
  homeErrorTryAgain: "Tentar de novo",
  homeErrorHome: "Início",
  eventsKindTrip: "Viagem",
  eventsKindOuting: "Passeio",
  eventsKindMeal: "Refeição",
  eventsKindParty: "Festa",
  eventsKindOther: "Outra coisa",
  eventsBackHome: "Início",
  eventsNewTitle: "Novo evento",
  eventsNewSubtitle: "Aquilo sobre o que vão decidir. As decisões vêm depois.",
  eventsFieldWhatIsIt: "O que é?",
  eventsTitlePlaceholder: "Viagem de verão ’27",
  eventsFieldKind: "Tipo",
  eventsFieldStarts: "Começa",
  eventsStartsHintNew: "Opcional. Deixe em branco se as datas ainda não estão definidas.",
  eventsFieldEnds: "Termina",
  eventsCreatePending: "Criando…",
  eventsCreateSubmit: "Criar evento",
  eventsSummaryDecidedFallback: "decidido",
  eventsShareHelpDecide: "Nos ajude a decidir: {event}",
  eventsSummarySetAside: "pulada",
  eventsSummaryGatheringIdeas: "reunindo ideias",
  eventsSummaryWaitingOrganizer: "esperando o organizador",
  eventsSummarySeeItAll: "Veja tudo: {url}",
  eventsCopySummaryLabel: "Copiar resumo para o Messenger",
  eventsEdit: "Editar",
  eventsShareTitle: "{event} · o que decidimos",
  eventsDatesOpen: "Datas em aberto",
  eventsDecidedOfTotal: "{decided} de {decisions}",
  eventsDecidedSoFar: "Decidido até agora",
  eventsNothingSettled: "Nada decidido ainda. A primeira decisão costuma ser rápida.",
  eventsWhenLabel: "Quando",
  eventsNightCount: "{count} noite",
  eventsDecisionsInOrder: "Em ordem",
  eventsDecisionsHeading: "Decisões",
  eventsVotedCount: "{voted} de {total} votaram",
  eventsNotYouYet: "você ainda não",
  eventsChange: "Alterar",
  eventsVote: "Votar",
  eventsDecidedFallbackCap: "Decidido",
  eventsSetAsideCap: "Pulada",
  eventsGatheringIdeasCap: "Reunindo ideias",
  eventsIdeaCount: "{count} ideia",
  eventsSoFar: "até agora",
  eventsWaitingOrganizerCap: "Esperando o organizador",
  eventsNotSettled: "Sem decisão",
  eventsSeeIdeas: "Ver ideias",
  eventsAddIdea: "Adicionar ideia",
  eventsReorderDecisions: "Reordenar decisões",
  eventsMoveUp: "Mover para cima",
  eventsMoveDown: "Mover para baixo",
  eventsAddDecision: "Adicionar uma decisão",
  eventsEventStatusReopen: "Este evento está {status}. Reabra para continuar decidindo.",
  eventsHowWeGotHere: "Como chegamos aqui",
  eventsSeeAll: "Ver tudo",
  eventsMarkDone: "Marcar este evento como concluído",
  eventsReopenEvent: "Reabrir este evento",
  eventsEditTitle: "Editar evento",
  eventsFieldName: "Nome",
  eventsStartsHintEdit: "Apague as duas para deixar as datas em aberto.",
  eventsSaveChanges: "Salvar alterações",
  eventsDeleteTitle: "Excluir este evento",
  eventsDeleteWarning: "Remove todas as decisões, votos e entradas do registro dele. Não há como desfazer. Se preferir, marque como concluído para manter o registro.",
  eventsDeleteConfirm: "Sim, excluir “{event}” para todos",
  eventsDeleteSubmit: "Excluir evento",
  eventsLogEntryCount: "{count} entradas",
  eventsLogNewestFirst: "Tudo, mais recente primeiro",
  newDecisionHeading: "Nova decisão",
  decisionstepTiebreak: "Desempate",
  decisionpillWinner: "Vencedora",
  decisionpillToFinal: "Para a final",
  decisionvotesFrom: "{votes} de {people}",
  decisionvoteCount: "{count} voto",
  decisionpersonCount: "{count} pessoa",
  decisionpicksUpToEach: "até {cap} cada um",
  decisionskippedCount: "{count} pularam",
  decisionskippedNames: "pularam: {names}",
  decisionprivateVotesNote: "{hidden} de {voters} votaram em modo privado, então esta rodada mostra apenas as contagens.",
  decisionvoterLeft: "alguém que saiu",
  decisionviaCaster: "{name} (por {caster})",
  decisioncasterFallback: "alguém",
  decisioneventClosedNote: "Este evento está {status}, então a votação está encerrada aqui.",
  decisiondecidedOn: "Decidido {date}",
  decisioneventDatesSet: "Estas são agora as datas do evento.",
  decisioncopyForMessenger: "Copiar para o Messenger",
  decisioncopyDecidedLine: "Decidido: {outcome}{tally}.",
  decisionreopenChangedMinds: "Mudaram de ideia? Reabra a última rodada",
  decisionsetAsideNote: "Esta decisão foi deixada de lado.",
  decisionbringItBack: "Trazer de volta",
  decisiondeleteForGood: "Excluir de vez…",
  decisiondeleteConfirmVotes: "Excluir esta decisão e seus votos de vez.",
  decisiondeleteDecision: "Excluir decisão",
  decisionideasSoFar: "Ideias até agora",
  decisionideaCount: "{count} ideia",
  decisionnoIdeasYet: "Ainda não há ideias. Seja o primeiro.",
  decisionsomeoneFallback: "Alguém",
  decisionpersonsIdea: "ideia de {name}",
  decisionanonymousIdea: "Ideia anônima",
  decisiongotAllIdeas: "Já tem todas as ideias?",
  decisionideasCloseHint: "As rodadas de ideias só fecham no prazo. Comece a próxima rodada quando a lista parecer completa.",
  decisionstartTheFinal: "Começar a final",
  decisionstartTheShortlist: "Começar a rodada de finalistas",
  decisionsuggestDates: "Sugira datas",
  decisionaddDateRange: "Adicione um intervalo de datas",
  decisionariaStart: "Início",
  decisionariaEnd: "Fim",
  decisionaddAnIdea: "Adicione uma ideia",
  decisionaddAnOption: "Adicione uma opção",
  decisionlongTextPlaceholder: "Um parágrafo: o plano, o lugar, o porquê",
  decisiontitlePlaceholder: "Casa de praia em Cascais",
  decisionwhyPlaceholder: "Por quê? (opcional)",
  decisionsuggestAnonymously: "Sugerir anonimamente",
  decisionaddButton: "Adicionar",
  decisionorganizerCollectingIdeas: "O organizador está reunindo ideias para esta.",
  decisionstatusVotedHidden: "votou · oculto",
  decisionstatusVoted: "votou",
  decisionstatusSkipped: "pulou",
  decisionstatusNotYet: "ainda não",
  decisionyourVote: "Seu voto",
  decisionvotingFor: "Votando por {name}",
  decisionvotedOfTotal: "{voted} de {total} votaram",
  decisionwaitingOn: "esperando por {names}",
  decisionideasCloseNote: "As ideias {closes}.",
  decisionchangeMindNote: "Você pode mudar de ideia até a rodada fechar. {closes}, ou assim que todos votarem.",
  decisioncopyAddIdeas: "Adicione suas ideias, {closes}:",
  decisioncopyVote: "{round}. Vote, {closes}:",
  decisioncopyStillWaiting: "Ainda esperando por {names}.",
  nudgeStillWaiting: "Ainda esperando por {names} — votem até {deadline}: {link}",
  nudgePersonLink: "{name}: {link}",
  nudgeOpenInBrowser: "Abra no Safari/Chrome — o navegador do Messenger pode bloquear o login.",
  decisiontieHeading: "Deu empate",
  decisiontieEndedLevel: "{options} terminaram empatadas.",
  decisiontiedJoinAnd: "e",
  decisiontieOrganizerHint: "Faça mais uma rodada entre elas, ou simplesmente decida.",
  decisiontieMemberHint: "O organizador vai desempatar.",
  decisiontiebreakRound: "Rodada de desempate",
  decisionjustTake: "Fique com {option}",
  decisionnotEnoughVotes: "Votos insuficientes",
  decisiontimeRanOut: "O tempo acabou com {turnout} de {members} votando.",
  decisionnoQuorumOrganizerHint: "Nada foi decidido. Dê mais tempo, vá com o líder ou deixe de lado.",
  decisionnoQuorumMemberHint: "Nada foi decidido ainda. O organizador vai dar mais tempo ou decidir.",
  decisiongiveMoreTime: "Dar mais tempo",
  decisiongoWith: "Vá com {option}",
  decisionsetAside: "Deixar de lado",
  decisionnothingToVote: "Nada para votar.",
  decisionnoIdeasCameIn: "Nenhuma ideia chegou antes de a rodada fechar.",
  decisionclosedNoResult: "A rodada fechou sem resultado.",
  decisionreopenOrSetAsideHint: "Reabra a última rodada ou deixe esta decisão de lado.",
  decisionorganizerCanReopen: "O organizador pode reabri-la.",
  decisionreopenLastRound: "Reabrir a última rodada",
  decisionhowItWent: "Como ficou",
  decisionearlierRounds: "Rodadas anteriores",
  decisionroundClosed: "{round} fechada",
  decisioncloseEveryoneVoted: "todos votaram, então fechou mais cedo",
  decisioncloseDeadline: "o tempo acabou",
  decisioncloseNoQuorum: "o tempo acabou, poucos votaram",
  decisioncloseByOrganizer: "fechada pelo organizador",
  decisionideasCameIn: "Chegaram {ideas}.",
  decisionshowMyHand: "Mostrar meu voto",
  decisionshowHand: "Mostrar o voto de {name}",
  decisionorganizerLabel: "Organizador",
  decisioncloseRoundNow: "Fechar esta rodada agora",
  decisionreopenRoundN: "Reabrir a rodada {number}",
  decisionrenameLabel: "Renomear",
  decisionsaveTitle: "Salvar título",
  decisionremoveOptionLabel: "Remover uma opção",
  decisionremove: "Remover",
  decisionfixOptionLabel: "Corrigir uma opção",
  decisionariaTitle: "Título",
  decisionnotePlaceholder: "Nota (opcional)",
  decisionsaveOption: "Salvar opção",
  decisionjustCallIt: "Decida você",
  decisiondecide: "Decidir",
  decisionsetThisAside: "Deixar esta decisão de lado",
  decisiondeleteThisDots: "Excluir esta decisão…",
  decisiondeleteConfirmAll: "Excluí-la e todos os seus votos de vez.",
  decisionorganizerFooter: "Estas opções são para você e para quem fez a pergunta. Tudo aqui fica registrado no histórico do evento.",
  decisionpillAskedAnonymously: "Perguntado anonimamente",
  familybackHome: "Início",
  familyintroSubtitle: "Todo mundo neste grupo pode votar nos eventos dele.",
  familyinviteLinkLabel: "Link de convite",
  familyshareTitle: "Entre em {family} no {brand}",
  familyshareText: "Vote com a gente no {brand}",
  familyinviteJoinNote: "Qualquer pessoa com o link pode entrar depois de fazer login.",
  familyrotateInvite: "Criar um link novo (o antigo para de funcionar)",
  familymembersHeading: "Membros",
  familyseatCount: "{count} lugares",
  familyyouSuffix: " (você)",
  familyroleOrganizer: "Organizador",
  familyroleProxyDesc: "Sem conta · alguém vota por esse lugar",
  familyroleMember: "Membro",
  familymakeOrganizer: "Tornar organizador",
  familymakeMember: "Tornar membro",
  familyremove: "Remover",
  familyproxyPill: "tutelado",
  familyrenameToggle: "Renomear",
  familynameFieldAria: "Nome",
  familysaveMember: "Salvar",
  familyvotePrivacyToggle: "Privacidade do voto",
  familyprivacyStatusMineHidden: "Seus votos começam ocultos.",
  familyprivacyStatusMineShown: "Seus votos aparecem com seu nome.",
  familyprivacyStatusOtherHidden: "Os votos de {name} começam ocultos.",
  familyprivacyStatusOtherShown: "Os votos de {name} aparecem com o nome.",
  familyprivacyExplain: "Os votos ocultos são contados e ainda ficam registrados com o nome. Se alguém ocultar, essa rodada mostra só os totais. Você pode revelar seu voto em qualquer decisão.",
  familyprivacyToggleMineShow: "Mostrar meus votos com meu nome",
  familyprivacyToggleMineHide: "Ocultar meus votos por padrão",
  familyprivacyToggleOtherShow: "Mostrar os votos de {name} com o nome",
  familyprivacyToggleOtherHide: "Ocultar os votos de {name} por padrão",
  familyproxyManagerToggle: "Quem vota por este lugar",
  familyhandToAria: "Passar para",
  familyhandOver: "Passar",
  familyaddProxyLabel: "Adicionar alguém sem celular",
  familyaddProxyHint: "Uma criança ou um avô. Você registra o voto dela pela sua tela, e ele conta como o de todo mundo. Até quatro por organizador.",
  familyaddProxyPlaceholder: "Alice",
  familyaddSeat: "Adicionar um lugar",
  familynonOrganizerNote: "Os organizadores adicionam lugares para crianças e parentes sem conta, e podem tornar outro adulto organizador.",
  familyleave: "Sair deste grupo",
  familyrenameFamilyLabel: "Renomear o grupo",
  familysaveName: "Salvar nome",
  familydeleteToggle: "Excluir este grupo…",
  familydeleteConfirm: "Excluir {family} e todos os eventos, decisões e votos dela. Isso não pode ser desfeito.",
  familydeleteButton: "Excluir o grupo inteiro",
  familynewTitle: "Quem decide junto?",
  familynewSubtitle: "Comece seu primeiro grupo e depois envie a todos um único link de convite.",
  familynameFieldLabel: "Nome do grupo",
  familynamePlaceholder: "Os Silva",
  familystartButton: "Começar o grupo",
  familyjoinCodeLabel: "Tem um código de convite?",
  familyjoinCodeHint: "É a última parte do link de convite que alguém te enviou.",
  familyjoinCodePlaceholder: "abcd2345",
  familyjoinButton: "Entrar em um grupo",
  pubMetaInviteTitle: "Convite",
  pubMetaJoinFamilyTitle: "Junte-se a {family} no {brand}",
  pubMetaInviteBrandTitle: "Convite · {brand}",
  pubMetaJoinDescription: "{count} pessoas dentro. Entre com Google, Apple ou Facebook para votar com eles.",
  pubMetaInviteInvalidDescription: "Este link de convite não é mais válido.",
  pubInvalidTitle: "Esse link de convite não é válido.",
  pubInvalidBody: "Ele pode ter sido substituído. Peça um novo para quem te enviou.",
  pubGoToYourFamily: "Ir para seus grupos",
  pubHome: "Início",
  pubInvitedToJoin: "Você foi convidado para entrar em",
  pubPeopleIn: "{count} pessoas dentro",
  pubInAppBrowserHint: "O login não funciona dentro do Messenger. Abra este link no Safari ou Chrome e volte.",
  pubContinueSocial: "Continuar com Google, Apple ou Facebook",
  pubImNewHere: "Sou novo por aqui",
  pubNoPasswords: "Sem senhas. Guardamos apenas seu nome e foto para a família saber quem votou.",
  pubJoiningPending: "Entrando…",
  pubJoinAsName: "Entrar como {name}",
  pubMetaSummaryTitle: "Resumo",
  pubMetaDecidedCount: "{decided} de {total} decididas",
  pubMetaOpenCount: "{count} abertas",
  pubMetaDecidedTitle: "{event} · o que decidimos",
  pubLinkDead: "Este link não leva mais a lugar nenhum.",
  pubUpdatedTime: "Atualizado {time}",
  pubDecidedHeading: "O que decidimos",
  pubReadOnlyLink: "{family} · link somente leitura",
  pubDatesTBD: "Datas a definir",
  pubPeopleCount: "{count} pessoas",
  pubNightsCount: "{count} noite",
  pubNoDecisions: "Ainda não há decisões.",
  pubSetAside: "Deixada de lado",
  pubGatheringIdeas: "Reunindo ideias",
  pubWaitingOrganizer: "Aguardando o organizador",
  pubOnlyFamilyVotes: "Só a família pode votar",
  pubDecidedToGo: "{decided} decididas · faltam {remaining}",
  pubOpenAndVote: "Abra e vote",
  pubJoinToVote: "Junte-se a {family} para votar",
  pubHowWeGotHere: "Como chegamos aqui",
  cmppickOne: "Escolha uma",
  cmppickUpTo: "Escolha até {max}",
  cmpchangeVote: "Mudar meu voto · {count} escolhidas",
  cmpcastVote: "Enviar meu voto · {count} escolhidas",
  cmpshowMore: "Ver mais",
  cmpshowLess: "Ver menos",
  cmphideVote: "Ocultar meu voto",
  cmphideVoteHint: "Mesmo assim fica registrado com seu nome, só não aparece para a família. Se alguém ocultar, esta rodada mostra só as contagens.",
  cmpskipDone: "Pulado · o que vocês decidirem",
  cmpskip: "Pular esta · o que vocês decidirem",
  cmptonight: "Hoje à noite",
  cmponeDay: "1 dia",
  cmpthreeDays: "3 dias",
  cmponeWeek: "1 semana",
  cmpround1Closes: "A rodada 1 fecha",
  cmptonightHint: "20h no seu horário. As próximas rodadas têm um dia cada.",
  cmpdeadlineHint: "As próximas rodadas têm o mesmo. Uma rodada também fecha assim que todos tiverem votado ou pulado.",
  cmpformatHintText: "Uma linha curta para cada uma.",
  cmpformatHintLongText: "Um parágrafo cada uma: um plano, um lugar, o porquê.",
  cmpformatHintDate: "Períodos de datas. A vencedora pode definir as datas do evento.",
  cmpplanBodyQuick: "Uma rodada. O jantar de hoje à noite.",
  cmpplanBodyShortlist: "Duas rodadas. Reduza as opções e depois escolha.",
  cmpplanBodyIdeas: "Três rodadas. Primeiro junte ideias.",
  cmpcountHintIdeas: "Começando com ideias? Deixe isto vazio e cada um adiciona as suas.",
  cmpcountHintExactly: "Exatamente {min}.",
  cmpcountHintAtLeast: "Pelo menos {min}.",
  cmpcountHintPicks: " Com {count} opções cada um escolhe até {picks}.",
  cmptwoOptions: "As duas opções",
  cmpoptionYes: "Sim",
  cmpoptionNo: "Não",
  cmpyesNo: "Sim / Não",
  cmpoptionsOnePerLine: "Opções, uma por linha",
  cmpoptionsPlaceholderText: "Apartamento em Alfama\nCasa de praia em Cascais\nHotel perto de Belém",
  cmpoptionsAParagraphEach: "Opções, um parágrafo cada uma",
  cmpoptionPlaceholderLong: "Apartamento em Alfama. Dá para ir a pé, perto do bonde, e o terraço acomoda todos nós no jantar.",
  cmpdateRangesToChoose: "Períodos de datas para escolher",
  cmpdateRangeStart: "{label} início",
  cmpdateRangeEnd: "{label} fim",
  cmpoptionN: "Opção {n}",
  cmpwhatDeciding: "O que vamos decidir?",
  cmptitlePlaceholder: "Onde vamos ficar?",
  cmpsectionFormat: "Formato",
  cmpsectionType: "Tipo",
  cmptypeHintAb: "Duas opções, escolha uma. Resolvido em uma rodada.",
  cmptypeHintSingle: "Escolha uma entre várias.",
  cmptypeHintMulti: "Cada um escolhe até {picks}; vence a mais escolhida.",
  cmpeachPersonPicks: "Cada pessoa escolhe até",
  cmponeRoundAb: "Uma rodada: A ou B é resolvido em um só voto.",
  cmpsectionRounds: "Rodadas",
  cmptoggleAddIdeasTitle: "Qualquer um pode adicionar ideias",
  cmptoggleAddIdeasBody: "Desative para deixar só com você",
  cmptoggleWinnerDatesTitle: "A vencedora define as datas do evento",
  cmptoggleWinnerDatesBody: "O período vencedor vira as datas do evento",
  cmptoggleAnonTitle: "Perguntar de forma anônima",
  cmptoggleAnonBody: "Seu nome não aparece na pergunta nem nas opções. Mesmo assim fica registrado.",
  cmpstartingPending: "Começando…",
  cmpstartRound1Ideas: "Começar a rodada 1 · juntar ideias",
  cmpstartRound1: "Começar a rodada 1",
  cmpcopyForMessenger: "Copiar para o Messenger",
  cmpcopied: "Copiado",
  cmptextToCopy: "Texto para copiar",
  cmpcopyLink: "Copiar link",
  cmpcopyThisLinkPrompt: "Copie este link",
  cmplinkCopiedPaste: "Link copiado. Cole no Messenger.",
  cmpshare: "Compartilhar",
  uibackLabel: "Voltar",
  fmtclosingNow: "fecha agora",
  fmtclosesInMinutes: "fecha em {n} min",
  fmtclosesInHours: "fecha em {n}h",
  fmtclosesAt: "fecha {when}",
  fmtclosesInDays: "fecha em {n} dias",
  fmtjustNow: "agora mesmo",
  fmtMinutesAgo: "há {n} min",
  fmtHoursAgo: "há {n}h",
  fmtDaysAgo: "há {n}d",
  fmtnightsCount: "{n} noite",
  fmtdateRangeTitle: "{range} · {nights}",
  errFamnameFamilyRequired: "Dê um nome ao grupo.",
  errFaminviteCodeInvalid: "Esse código de convite não parece certo.",
  errFaminviteLinkExpired: "Esse link de convite não é mais válido. Peça um novo.",
  errFamorganizerOnlyAddSeat: "Só um organizador pode adicionar um lugar para alguém. Peça para te tornarem organizador.",
  errFamnamePersonRequired: "Dê um nome a essa pessoa.",
  errFamduplicateNameAddInitial: "Já tem um {name} aqui. Adicione a inicial do sobrenome.",
  errFamproxyLimitReached: "Você pode votar por até {max} pessoas. Peça a outro adulto para adicionar o restante.",
  errFamnotProxySeat: "Esse lugar não é um lugar tutelado.",
  errFamremoveSeatNotAllowed: "Só quem adicionou, ou um organizador, pode remover um lugar.",
  errFamorganizerOnlyRemovePeople: "Só um organizador pode remover pessoas.",
  errFampersonNotInFamily: "Essa pessoa não está neste grupo.",
  errFamcannotRemoveSelf: "Você não pode remover a si mesmo.",
  errFamcannotRemoveOrganizer: "Organizadores não podem ser removidos aqui.",
  errFamorganizerOnlyGeneric: "Só um organizador pode fazer isso.",
  errFamorganizerNeedsAccount: "Só alguém com uma conta pode ser organizador.",
  errFamorganizerOnlyChangeInvite: "Só um organizador pode alterar o link de convite.",
  errFammakeOrganizerBeforeLeaving: "Torne outra pessoa organizadora antes de sair.",
  errFamnotAnOrganizer: "Essa pessoa não é organizadora.",
  errFamneedOneOrganizerDemote: "Primeiro torne outra pessoa organizadora — todo grupo precisa de um.",
  errFamorganizerOnlyMoveSeat: "Só um organizador pode mover um lugar.",
  errFamhandToOrganizer: "Passe para outro organizador.",
  errFamorganizerOnlyDeleteFamily: "Só um organizador pode excluir o grupo.",
  errFamconfirmDeleteRequired: "Marque a caixa para confirmar que você quer excluir tudo.",
  errFamrenameNotAllowed: "Você pode alterar seu próprio nome; um organizador pode alterar o de qualquer pessoa.",
  errFamduplicateName: "Já tem um {name} aqui.",
  errFamprivacyNotAllowed: "Só essa pessoa, ou quem vota por ela, pode alterar isso.",
  errDecEventClosedAddDecisions: "Este evento está fechado. Reabra-o para adicionar decisões.",
  errDecTitleRequired: "O que vamos decidir? Dê um título.",
  errDecDeadlineInvalid: "Esse prazo não parece certo.",
  errDecAbJustTwo: "A ou B são apenas duas opções. Use múltipla escolha para mais.",
  errDecTooManyOptions: "Opções demais.",
  errDecDateInvalid: "Uma das datas não parece certa.",
  errDecEndBeforeStart: "Uma data de término é anterior à data de início.",
  errDecPickDatesFirst: "Escolha as datas primeiro.",
  errDecTypeIdeaFirst: "Digite a ideia primeiro.",
  errDecDecisionClosed: "Esta decisão está fechada.",
  errDecEventClosed: "Este evento está fechado.",
  errDecAbKeepsTwoOptions: "Esta é uma pergunta A ou B, então ela mantém suas duas opções.",
  errDecNoRoundOpenNow: "Nenhuma rodada está aberta agora.",
  errDecNoAddDuringFinal: "Não dá para adicionar opções durante a rodada final. Em vez disso, reabra a rodada anterior.",
  errDecOnlyOrganizerAddShortlist: "Só o organizador pode adicionar opções depois que a rodada de finalistas começou.",
  errDecOrganizerCollectingIdeas: "O organizador está recolhendo as ideias desta decisão.",
  errDecIdeaAlreadyListed: "Essa ideia já está na lista.",
  errDecAlreadySettled: "Esta decisão já está resolvida.",
  errDecCantVoteFromSeat: "Você não pode votar por esse lugar.",
  errDecCantActFromSeat: "Você não pode fazer isso por esse lugar.",
  errDecNoVoteIdeasRound: "Ninguém vota durante a rodada de ideias.",
  errDecPickOneOrSkip: "Escolha pelo menos uma, ou pule.",
  errDecRoundJustClosed: "Essa rodada acabou de fechar.",
  errDecOptionNoLongerRunning: "Uma dessas opções não está mais na disputa.",
  errDecPickOne: "Escolha uma.",
  errDecPickUpTo: "Escolha até {cap}.",
  errDecOnlyOrganizerOrAsker: "Só o organizador, ou quem fez esta pergunta, pode fazer isso.",
  errDecNoRoundOpen: "Nenhuma rodada está aberta.",
  errDecNoRoundToExtend: "Nenhuma rodada aberta para estender.",
  errDecNothingToReopen: "Ainda não há nada para reabrir.",
  errDecOnlyLastClosedReopen: "Só a última rodada fechada pode ser reaberta.",
  errDecAlreadySettledReopen: "Esta decisão já está resolvida. Reabra-a primeiro.",
  errDecOptionNotRunning: "Essa opção não está na disputa.",
  errDecNoTieToBreak: "Não há empate para desempatar.",
  errDecAbKeepsTwoFixInstead: "Uma pergunta A ou B mantém suas duas opções. Edite uma, em vez disso.",
  errDecRemoveOnlyWhileOpen: "As opções só podem ser removidas enquanto uma rodada está aberta.",
  errDecNoRemoveDuringFinal: "Não dá para remover opções durante a rodada final. Em vez disso, reabra a rodada anterior.",
  errDecGiveTitle: "Dê um título.",
  errDecTickToDelete: "Marque a caixa para excluir esta decisão de vez.",
  errDecNotSetAside: "Esta decisão não foi deixada de lado.",
  errDecNoRoundToBringBack: "Não há rodada para trazer de volta.",
  errDecGiveOptionTitle: "Dê um título à opção.",
  errDecOptionNotHere: "Essa opção não está aqui.",
  errDecOptionNameTaken: "Outra opção já tem esse nome.",
  errDecShowHandAfterClose: "Você pode revelar seu voto depois que a rodada fechar.",
  errDecNotYourSeat: "Esse lugar não é seu.",
  errDecNounOptions: "opções",
  errDecNounDateRanges: "períodos de datas",
  errDecAbNeedsTwo: "A ou B precisa de exatamente duas {noun} diferentes.",
  errDecShortlistNeedsMin: "Uma rodada de finalistas precisa de pelo menos {count} {noun}, ou use um voto rápido.",
  errDecMultiNeedsMin: "«Escolher várias» precisa de pelo menos {count} {noun}, ou mude para múltipla escolha.",
  errDecQuickNeedsMin: "Um voto rápido precisa de pelo menos {count} {noun}.",
  errDecOnePerLine: ", uma por linha",
  errDecActorSomeone: "Alguém",
  errDecQuickVoteLabel: "voto rápido",
  errDecRoundsCount: "{count} rodadas",
  errDecLogOpened: "{actor} abriu \"{title}\" ({summary}).",
  errDecLogSuggested: "{actor} sugeriu \"{title}\".",
  errDecLogProxyVoted: "{voter} votou por {seat}.",
  errDecLogExtended: "{actor} deu mais tempo para a rodada {number}.",
  errDecLogReopened: "{actor} reabriu a rodada {number}{clearedOutcome}{votesAgain}.",
  errDecReopenClearedOutcome: " e limpou o resultado",
  errDecReopenVotesAgain: "; todo mundo vota de novo",
  errDecLogDecided: "{title} decidido: {option}. {actor} bateu o martelo.",
  errDecLogTiebreak: "{actor} começou um desempate entre {options}.",
  errDecAndJoiner: " e ",
  errDecAnOption: "uma opção",
  errDecLogSetAside: "{actor} deixou \"{title}\" de lado.",
  errDecLogRemoved: "{actor} removeu \"{option}\".",
  errDecLogRenamed: "{actor} renomeou \"{oldTitle}\" para \"{newTitle}\".",
  errDecLogOptionChanged: "{actor} mudou \"{oldTitle}\" para \"{newTitle}\".",
  errDecLogBroughtBack: "{actor} trouxe \"{title}\" de volta.",
  errDecEventNameRequired: "Dê um nome ao evento.",
  errDecEventDateInvalid: "Essa data não parece certa.",
  errDecEventEndBeforeStart: "A data de término é anterior à data de início.",
  errDecEventGone: "Esse evento não existe mais.",
  errDecOnlyOrganizerChange: "Só o organizador pode alterar isso.",
  errDecOnlyOrganizerEdit: "Só o organizador pode editar isso.",
  errDecOnlyOrganizerDeleteEvent: "Só um organizador pode excluir um evento.",
  errDecTickToDeleteEvent: "Marque a caixa para confirmar que quer excluí-lo.",
  errDecLogEventStarted: "{actor} começou {title}.",
  errDecLogEventUpdated: "{actor} {changes}.",
  errDecChangeRenamedTo: "renomeou para \"{title}\"",
  errDecChangeSetDates: "definiu as datas: {startsOn}{endRange}",
  errDecDateToRange: " a {endsOn}",
  errDecChangeClearedDates: "limpou as datas",

  // engine + format labels
  enginePlanQuick: "Votação rápida",
  enginePlanShortlistFinal: "Pré-seleção e final",
  enginePlanIdeasShortlistFinal: "Ideias, pré-seleção, final",
  engineFormatText: "Texto",
  engineFormatLongText: "Texto longo",
  engineFormatDate: "Datas",
  engineVoteTypeAb: "A ou B",
  engineVoteTypeSingle: "Múltipla escolha",
  engineVoteTypeMulti: "Escolher várias",
  engineRoundIdeas: "Ideias",
  engineRoundShortlist: "Pré-seleção",
  engineRoundFinal: "Final",
  engineRoundTiebreak: "Desempate",
  engineRoundQuickVote: "Votação rápida",
  engineRoundNofM: "Rodada {number} de {total} · {label}",
  engineInstructionIdeas: "Adicione ideias. Ninguém vota ainda.",
  engineInstructionPickOne: "Escolha uma.",
  engineInstructionPickUpTo: "Escolha até {max}.",
  engineInstructionShortlist: "{picks} As {advanceCount} mais votadas vão para a final.",
  engineInstructionFinal: "{picks} A mais votada vence.",
  fmtClosingNow: "fecha agora",
  fmtClosesInMin: "fecha em {n} min",
  fmtClosesInHours: "fecha em {n}h",
  fmtClosesInDays: "fecha em {n} dias",
  fmtClosesWhen: "fecha {when}",
  fmtDeadlineInMin: "{n} min",
  fmtDeadlineInHours: "{n}h",
  fmtJustNow: "agora mesmo",
  fmtMinAgo: "há {n} min",
  fmtNightSingular: "{count} noite",
  fmtNightPlural: "{count} noites",
  mgroupYourGroups: "Seus grupos",
  mgroupGroupLabel: "Grupo",
  mgroupManagePeople: "Gerenciar pessoas",
  mgroupNewOrJoin: "Criar ou entrar em um grupo",
  familyAddFromOtherGroups: "Adicionar dos seus outros grupos",
  familyAddFromOtherGroupsHint: "Pessoas com quem você já compartilha um grupo. Ao adicioná-las, elas ganham um lugar aqui na hora — sem link de convite.",
  familyInGroups: "Em {groups}",
  familyAddPersonButton: "Adicionar",
  familyAddGroupTitle: "Adicionar um grupo",
  familyAddGroupSubtitle: "Crie um novo grupo ou entre em um com um código de convite. Você pode alternar entre seus grupos quando quiser.",
  familyCreateGroupButton: "Criar grupo",
  errFamGroupGone: "Esse grupo não existe mais.",
  errFamNotInGroup: "Você não está nesse grupo.",
  errFamOrganizerOnlyAddPeople: "Só um organizador pode adicionar pessoas.",
  errFamAlreadyHere: "Você já está aqui.",
  errFamShareGroupToAdd: "Você só pode adicionar alguém com quem já compartilha um grupo.",
  errFamPersonUnreachable: "Não é mais possível acessar essa pessoa.",
  errFamOrganizerOnlyRenameGroup: "Só um organizador pode renomear o grupo.",

  feedbackEntryLink: "Enviar feedback",
  feedbackBackHome: "Início",
  feedbackTitle: "Enviar feedback",
  feedbackSubtitle: "Uma ideia, um problema ou algo que você gostaria que funcionasse diferente. Se adotarmos, vira uma issue pública que podemos acompanhar, publicada sem o seu nome.",
  feedbackKindLabel: "De que tipo?",
  feedbackKindBug: "Algo está quebrado",
  feedbackKindIdea: "Uma ideia",
  feedbackKindOther: "Outra coisa",
  feedbackMessageLabel: "Seu feedback",
  feedbackMessagePlaceholder: "O que você mudaria?",
  feedbackPrivacyNote: "Por favor, não inclua nomes, e-mails nem links: isto é publicado sem o seu nome, e dados pessoais e links são removidos automaticamente.",
  feedbackSubmit: "Enviar",
  feedbackSubmitPending: "Enviando…",
  feedbackSentTitle: "Valeu — recebido.",
  feedbackSentBody: "Lemos todos. Se agirmos sobre ele, vira uma issue pública, nunca com o seu nome.",
  feedbackSendAnother: "Enviar outro",
  feedbackReviewLinkOwner: "Revisar a fila",
  feedbackReviewTitle: "Fila de feedback",
  feedbackReviewSubtitle: "Leia o texto exato, edite se precisar e publique de forma anônima no rastreador. Aqui nada é público ainda.",
  feedbackReviewEmpty: "Nada aguardando. Feedbacks novos aparecem aqui para revisão antes de serem publicados.",
  feedbackReviewNotConnected: "O GitHub não está conectado, então nada pode ser publicado ainda. Defina GITHUB_FEEDBACK_TOKEN e GITHUB_FEEDBACK_REPO para ativar.",
  feedbackReviewFrom: "De {who}",
  feedbackReviewInternal: "Mostrado só para sua revisão — nunca publicado na issue.",
  feedbackReviewEditHint: "Edite antes de publicar se algo precisar ser cortado. Links e dados pessoais são removidos novamente ao publicar.",
  feedbackReviewApprove: "Publicar no GitHub",
  feedbackReviewApprovePending: "Publicando…",
  feedbackReviewReject: "Rejeitar",
  feedbackReviewPostedBanner: "Publicado no GitHub.",
  feedbackReviewRejectedBanner: "Rejeitado — não será publicado.",
  feedbackReviewFailedNote: "A última tentativa de publicar falhou. Tente de novo.",
  feedbackReviewRecentLabel: "Tratado recentemente",
  feedbackReviewPostedPill: "Publicado",
  feedbackReviewRejectedPill: "Rejeitado",
  feedbackReviewViewIssue: "Ver issue #{number}",
  errFeedbackTooShort: "Adicione um pouco mais de detalhe primeiro.",
  errFeedbackTooMany: "É muito feedback para um dia só — tente amanhã.",
  errFeedbackGone: "Esse item não está mais na fila.",
  errFeedbackNotConnected: "O GitHub não está conectado, então isto ainda não pode ser publicado.",
  errFeedbackPostFailed: "Não foi possível publicar no GitHub agora. Foi salvo; tente de novo.",
  homeCopyNudge: "Copiar lembrete",
  homeDecidedLink: "Decidido",
  decidedTitle: "O que já decidimos",
  decidedEmpty: "Nada decidido ainda. As decisões resolvidas se reúnem aqui conforme a família as toma.",
  decidedInEvent: "em {event}",
  trailWon: "venceu {winner}–{runnerUp}",
  eventsQuietTitle: "Parado há um tempo",
  eventsQuietBody: "Nada aconteceu aqui há {weeks} semanas. Encerrar ou continuar decidindo?",
  decisionGridTitle: "Quem pode em cada data",

  errDecLogAskedAgain: "{actor} perguntou “{title}” de novo.",
  errDecLogEventStartedFrom: "{actor} criou este evento a partir de “{title}”.",
  eventsCopyTitle: "{title} (cópia)",
  decisionAskAgain: "Perguntar de novo",
  decisionUndo: "Desfazer",
  decisionAddToCalendar: "Adicionar à agenda",
  decisionOpenInMaps: "Abrir no Maps",
  eventsShareLinksTitle: "Compartilhar",
  eventsRotateShareLink: "Gerar um novo link",
  eventsRotateShareHint: "O link somente-leitura anterior para de funcionar. Use se ele vazou.",
  eventsDuplicate: "Duplicar como novo evento",
  eventsDuplicateHint: "Copia as decisões e suas opções como uma nova lista, deixadas de lado para você abrir cada uma quando quiser. Nenhum voto é copiado.",

  cmprankedFinalTitle: "Rodada final por ordem",
  cmprankedFinalBody: "Na final, cada um ordena as opções; a mais baixa cai até uma ter maioria.",
  cmprankEmpty: "Toque nas opções na sua ordem — a favorita primeiro.",
  cmprankChoiceHint: "Toque para ordenar; toque em uma já ordenada para remover.",
  decisionRankedNote: "Apurado por segundo turno instantâneo: a opção mais baixa cai até uma ter maioria.",
  engineInstructionRankedFinal: "Ordene-as. A mais baixa cai até uma ter maioria.",
  cmpadultsOnlyTitle: "Os adultos decidem",
  cmpadultsOnlyBody: "Os assentos das crianças podem acompanhar, mas não contam aqui.",
  decisionAdultsPill: "Os adultos decidem",
  decisionAdvisorySeat: "Esta é para os adultos. {name} pode acompanhar, mas o voto não conta.",
  errDecAdultsOnlySeat: "Esta decisão é para adultos, então esse assento não pode votar.",

  familyGuestPill: "Convidado",
  familyGuestToggle: "Acesso de convidado",
  familyGuestExplain: "Uma visita para um só evento. Vota e conta como qualquer um enquanto está aqui; remova todos os convidados com um toque quando o evento acabar.",
  familyGuestMark: "Marcar como convidado",
  familyGuestUnmark: "Não é mais convidado",
  familyRemoveGuests: "Remover todos os convidados ({count})",
  errFamOrganizerOnlyGuests: "Só um organizador pode gerenciar convidados.",
  errFamGuestNotOrganizer: "Um organizador não pode ser convidado.",

  familyNamedSeatsLabel: "Votar sem fazer login",
  familyNamedSeatsExplain: "Para parentes no Messenger ou quem não tem conta Google ou Apple. Cada pessoa recebe um link pessoal; toca o nome uma vez e depois vota por esse link.",
  familyNamedSeatsOn: "Desligar voto por link",
  familyNamedSeatsOff: "Ligar voto por link",
  familyAddLinkSeatLabel: "Adicionar lugar com link",
  familyAddLinkSeatHint: "Cria um link pessoal /p/ para mandar no chat. Não precisam de conta.",
  familyAddLinkSeatPlaceholder: "Vovó",
  familyAddLinkSeatButton: "Adicionar lugar + link",
  familyPersonalLinkLabel: "Link pessoal de voto",
  familyPersonalLinkShareTitle: "Link de voto de {name} no {brand}",
  familyPersonalLinkShareText: "Este link é só para {name}.",
  familyRotatePersonalLink: "Criar um link novo (o antigo para de funcionar)",
  familyRevokePersonalLink: "Remover lugar",
  familyMessengerOptInExplain: "Este link do Messenger conecta o Messenger deste lugar ao grupo. Expira em breve — envie só para essa pessoa.",
  familyMessengerOptInMint: "Criar link do Messenger",
  familyMessengerOptInRefresh: "Criar um link novo do Messenger",
  familyMessengerOptInPending: "Criando link…",
  familyMessengerOptInExpiresPrefix: "Expira",
  errFamMessengerOptInUnavailable: "Links de opt-in do Messenger ainda não estão disponíveis neste deploy.",
  errFamMessengerOptInForbidden: "Só um organizador pode criar um link do Messenger.",
  errFamMessengerOptInNotFound: "Esse lugar não está disponível para um link do Messenger.",
  familyroleLinkSeat: "vota por link",
  seatVotingAs: "Votando como {name}.",
  seatNotYou: "Não é você?",
  seatHomeTitle: "Suas votações",
  seatHomeEmpty: "Nada precisa de você agora. Volte quando alguém abrir uma rodada.",
  seatClaimTitle: "Votar como {name}",
  seatClaimBody: "Este link é só para você. Toque abaixo para abrir sua cédula neste celular.",
  seatClaimButton: "Sou {name}",
  seatClaimPending: "Abrindo…",
  seatNeedLinkTitle: "Precisa de um link pessoal",
  seatNeedLinkBody: "Peça a quem organiza o grupo o seu link de voto. Parece /p/…",
  pubMetaPersonalLinkTitle: "Seu link de voto",
  errFamOrganizerOnlyLinkSeats: "Só um organizador pode gerenciar lugares com link.",
  errFamLinkSeatsOff: "Ative o voto por link primeiro.",
  errFamLinkSeatNameRequired: "Digite um nome para este lugar.",
  errFamNotLinkSeat: "Esse lugar não é de link.",
  errSeatLinkInvalid: "Esse link de voto não é mais válido. Peça um novo.",
  logLinkSeatAdded: "{organizer} adicionou um lugar com link para {name}.",
  logPersonalLinkRotated: "{organizer} criou um novo link de voto para {name}.",
  logSeatClaimed: "{name} abriu o link de voto.",

  decisionRemindLabel: "Enviar lembretes para mim",
  decisionRemindOnNote: "Ligado: você receberá um e-mail quando uma rodada estiver para fechar com gente ainda por votar. Só você, nunca a família.",
  decisionRemindOffNote: "Desligado. O app nunca escreve para a família.",
  decisionRemindTurnOn: "Ligar lembretes",
  decisionRemindTurnOff: "Desligar lembretes",
  reminderEmailSubject: "Ainda esperando em “{title}”",
  reminderEmailBody: "Ainda esperando por {waiting} — votem até {deadline}: {link}\n\nAbra no Safari/Chrome — o navegador do Messenger pode bloquear o login.",
};

const DICTS: Record<Locale, Messages> = { en, es, "pt-BR": ptBR };

export function messages(locale: Locale): Messages {
  return DICTS[locale] ?? en;
}

/** Fill {placeholder} tokens in a catalog string: interpolate(t.homeGreeting, { name }). */
export function interpolate(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, k) => (k in vars ? String(vars[k]) : `{${k}}`));
}
