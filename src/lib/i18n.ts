import { Direction, Language, Severity } from '../types';

export interface Translations {
  brandName: string;
  brandSubtitle: string;
  tools: string;
  toolWizard: string;
  toolSampleEast: string;
  toolSampleWest: string;
  toolEmpty: string;
  toolError: string;
  heroBadge: string;
  heroTitle: string;
  heroSubtitle: string;
  planMyAdjustment: string;
  howItWorks: string;
  privacyNote: string;
  sampleJourney: string;
  viewSample: string;
  marqueeHeading: string;
  marqueeSubheading: string;
  destinationPreviewLabel: string;
  routeMapAria: (originName: string, destName: string) => string;
  takeoffSceneAria: (destName: string) => string;
  skipIntro: string;
  closePreview: string;
  recoveryHint: (days: number, directionText: string, severityText: string) => string;
  cuesHeading: string;
  cuesSubtitle: string;
  viewEmptyState: string;
  sleepCardTitle: string;
  sleepCardSubtitle: string;
  sleepCardBody: string;
  sleepCardTips: [string, string, string];
  lightCardTitle: string;
  lightCardSubtitle: string;
  lightCardBody: string;
  lightCardTips: [string, string, string];
  caffeineCardTitle: string;
  caffeineCardSubtitle: string;
  caffeineCardBody: string;
  caffeineCardTips: [string, string, string];
  footerLeft: string;
  footerRight: string;
  navPlanButton: string;
  heroStorySubtitle: string;
  scrollCue: string;
  hookStatement: string;
  hookSupport: string;
  storyKicker: string;
  storyHeading: string;
  storyStepPrefix: (n: number) => string;
  teaserKicker: string;
  teaserTitle: string;
  teaserOriginNote: string;
  teaserDestinationLabel: string;
  teaserResultSentence: (shift: string, dir: string, days: number) => string;
  teaserSameZoneSentence: (shift: string) => string;
  teaserBuildButton: string;
  finalCtaHeading: string;
  finalCtaSubtext: string;

  // Wizard
  home: string;
  stepOf: (step: number, total: number) => string;
  quickSampleRoutes: string;
  step1Title: string;
  step1Subtitle: string;
  fromLabel: string;
  toLabel: string;
  searchCityPlaceholder: string;
  noCitiesFound: string;
  swapCities: string;
  yourTimeShift: string;
  back: string;
  nextFlightTimes: string;

  step2Title: string;
  step2Subtitle: string;
  departureDate: string;
  departureTime: string;
  arrivalDate: string;
  arrivalTime: string;
  estimatedDuration: string;
  nextSleepHabits: string;

  step3Title: string;
  step3Subtitle: string;
  usualBedtime: string;
  usualWakeTime: string;
  includeCaffeine: string;
  includeCaffeineDesc: string;
  preFlightAdjustment: string;
  preFlightAdjustmentDesc: string;
  buildPlan: string;

  // Loading
  loadingTitle: string;
  loadingSubtitle: string;
  loadingStatuses: string[];
  viewPlan: string;

  // Results
  demoData: string;
  yourPlan: string;
  savePlan: string;
  saved: string;
  addToCalendar: string;
  print: string;
  editRoute: string;
  yourJourney: string;
  directionLabel: string;
  timeZonesLabel: string;
  zonesShort: string;
  settlingInLabel: string;
  settlingShort: string;
  daysUnit: (n: number) => string;
  hoursUnit: (s: string) => string;
  journeySummary: (dir: string, shift: string, days: number) => string;
  todayTitle: (dayLabel: string) => string;
  next3Steps: string;
  ribbonTitle: string;
  ribbonSubtitleDesktop: string;
  ribbonSubtitleMobile: string;
  legendSleep: string;
  legendLight: string;
  legendCaffeine: string;
  legendCaffeineShort: string;
  legendFlight: string;
  dayHeader: string;
  todayPill: string;
  flightLabel: string;
  dayLabel: (offset: number) => string;
  sleepRowLabel: string;
  daylightRowLabel: string;
  caffeineRowLabel: string;
  flightRowLabel: string;
  beforeTime: (t: string) => string;
  stepMorningLight: (t: string) => string;
  stepEveningLight: (t: string) => string;
  stepSteadyLight: (t: string) => string;
  stepCaffeine: (t: string) => string;
  stepNoCaffeineGuidance: string;
  stepSleep: (t: string) => string;
  disclaimerText: string;

  // Empty
  emptyTitle: string;
  emptySubtitle: string;
  startPlanning: string;
  savedJourney: string;
  openSavedPlan: string;
  clearSaved: string;
  openDemo: string;

  // Error
  errorBadge: string;
  errorTitle: string;
  errorSubtitle: string;
  returnToForm: string;
  errSameTitle: string;
  errSameBody: (city: string) => string;
  errSameAction: string;
  errArrivalTitle: string;
  errArrivalBody: string;
  errArrivalAction: string;
  errSleepTitle: string;
  errSleepBody: string;
  errSleepAction: string;
  errStorageTitle: string;
  errStorageBody: string;
  errStorageRetry: string;

  // Directions & Severities
  directions: Record<Direction, string>;
  severities: Record<Severity, string>;

  // Inline Validation Errors
  errors: {
    missingCities: string;
    sameCity: string;
    missingFlightTimes: string;
    arrivalBeforeDeparture: string;
    durationTooShort: string;
    durationTooLong: string;
    missingSleepTimes: string;
    invalidSleepTimes: string;
  };

  // Toasts
  toastSavedTitle: string;
  toastSavedDesc: string;
  toastSaveErrorTitle: string;
  toastSaveErrorDesc: string;
  toastCalendarTitle: string;
  toastCalendarDesc: string;
  toastClearedTitle: string;
}

const EN: Translations = {
  brandName: 'Dawn Shift',
  brandSubtitle: 'Earth Voyage Hub',
  tools: 'Tools',
  toolWizard: 'New recovery plan',
  toolSampleEast: 'Sample: Frankfurt → Bangkok',
  toolSampleWest: 'Sample: Tbilisi → New York',
  toolEmpty: 'Empty & saved state',
  toolError: 'Troubleshooting guide',
  heroBadge: 'Jetlag Recovery Planner',
  heroTitle: 'Land ready, not tired.',
  heroSubtitle:
    "Share your flight and usual sleep rhythm. We'll craft a gentle, day-by-day plan for rest, morning light, and coffee.",
  planMyAdjustment: 'Plan my adjustment',
  howItWorks: 'How it works',
  privacyNote: 'Free. No account. Your data stays in your browser.',
  sampleJourney: 'Sample journey',
  viewSample: 'View sample',
  marqueeHeading: 'Where are you heading?',
  marqueeSubheading: 'Pick a destination to preview your route, dawn palette, and daylight cues.',
  destinationPreviewLabel: 'Destination preview',
  routeMapAria: (originName, destName) => `Flight route from ${originName} to ${destName}`,
  takeoffSceneAria: (destName) => `Sunrise takeoff preview toward ${destName}`,
  skipIntro: 'Skip',
  closePreview: 'Close destination preview',
  recoveryHint: (days, directionText, severityText) =>
    `${severityText} ${directionText.toLowerCase()} shift · Plan about ${days} ${days === 1 ? 'day' : 'days'} to settle`,
  cuesHeading: 'Three gentle cues for your body clock',
  cuesSubtitle: 'Simple local times from three days before departure through five days after you land.',
  viewEmptyState: 'View empty state',
  sleepCardTitle: 'Sleep timing',
  sleepCardSubtitle: 'Restful periwinkle windows',
  sleepCardBody:
    'Ease into your destination bedtime gradually before takeoff so your first night feels natural.',
  sleepCardTips: [
    'Shift bedtime about 1 hour per day before flying.',
    'Keep your room dark, quiet, and cool.',
    'Avoid bright screens 30 minutes before bed.',
  ],
  lightCardTitle: 'Light exposure',
  lightCardSubtitle: 'Soft golden daylight',
  lightCardBody:
    'Know when to step into morning sun—or rest your eyes—so your rhythm adjusts effortlessly.',
  lightCardTips: [
    'Eastbound: seek bright morning light at your destination.',
    'Westbound: seek late-afternoon or evening daylight.',
    'Wear sunglasses when light would work against your shift.',
  ],
  caffeineCardTitle: 'Caffeine cutoff',
  caffeineCardSubtitle: 'Warm coral guardrails',
  caffeineCardBody:
    'Enjoy your morning coffee at the right moment without making it harder to fall asleep later.',
  caffeineCardTips: [
    'Stop caffeine about 8 hours before your target bedtime.',
    'Keep your morning coffee anchored to your wake window.',
    'Watch hidden caffeine in black tea, matcha, and cola.',
  ],
  footerLeft: 'Earth Voyage Hub · Dawn Shift',
  footerRight: 'Simulated, general wellness guidance, not medical advice.',
  navPlanButton: 'Plan',
  heroStorySubtitle:
    'Gentle daily windows for sleep, light, and coffee — tailored to your flight.',
  scrollCue: 'Scroll',
  hookStatement: "Your body clock doesn't land when you do.",
  hookSupport:
    'While your flight crosses time zones in hours, your circadian rhythm shifts one soft morning at a time.',
  storyKicker: 'How Dawn Shift guides you',
  storyHeading: 'Three cues from twilight to morning',
  storyStepPrefix: (n) => `0${n}`,
  teaserKicker: 'Instant route check',
  teaserTitle: 'See how far your clock needs to travel',
  teaserOriginNote: 'From Tbilisi (TBS)',
  teaserDestinationLabel: 'Choose a destination',
  teaserResultSentence: (shift, dir, days) =>
    `${shift}, ${dir}, about ${days} ${days === 1 ? 'day' : 'days'} to feel fully settled`,
  teaserSameZoneSentence: (shift) =>
    `${shift}, same time zone — steady sleep and daylight keep you aligned`,
  teaserBuildButton: 'Build my full plan',
  finalCtaHeading: 'Ready for a softer landing?',
  finalCtaSubtext:
    'Turn your flight details into calm, day-by-day local windows before you pack.',

  home: 'Home',
  stepOf: (step, total) => `Step ${step} of ${total}`,
  quickSampleRoutes: 'Quick sample routes:',
  step1Title: 'Where are you flying?',
  step1Subtitle: "We'll detect the time zones automatically for both cities.",
  fromLabel: 'From',
  toLabel: 'To',
  searchCityPlaceholder: 'Search city or airport code…',
  noCitiesFound: 'No matching cities found',
  swapCities: 'Swap origin and destination',
  yourTimeShift: 'Your time shift',
  back: 'Back',
  nextFlightTimes: 'Next: Flight times',

  step2Title: 'When do you fly?',
  step2Subtitle: 'Enter local takeoff and landing times for each airport.',
  departureDate: 'Departure date',
  departureTime: 'Departure time',
  arrivalDate: 'Arrival date',
  arrivalTime: 'Arrival time',
  estimatedDuration: 'Estimated flight duration',
  nextSleepHabits: 'Next: Sleep habits',

  step3Title: 'Your usual sleep rhythm',
  step3Subtitle: 'We anchor every pre-flight and arrival cue around your normal hours.',
  usualBedtime: 'Usual bedtime',
  usualWakeTime: 'Usual wake time',
  includeCaffeine: 'Include caffeine guidance',
  includeCaffeineDesc: 'Set a daily cutoff about 8 hours before your target bedtime.',
  preFlightAdjustment: 'Pre-flight adjustment',
  preFlightAdjustmentDesc: 'Shift bedtime ~1 hour per day for up to 3 days before departure.',
  buildPlan: 'Build recovery plan',

  loadingTitle: 'Setting your body clock...',
  loadingSubtitle: 'Gently aligning your rest, daylight, and coffee windows.',
  loadingStatuses: [
    'Reading your route...',
    'Setting your body clock...',
    'Finding your best light windows...',
  ],
  viewPlan: 'View plan',

  demoData: 'Demo data',
  yourPlan: 'Your plan',
  savePlan: 'Save plan',
  saved: 'Saved',
  addToCalendar: 'Add to calendar',
  print: 'Print',
  editRoute: 'Edit route',
  yourJourney: 'Your journey',
  directionLabel: 'Direction',
  timeZonesLabel: 'Time zones',
  zonesShort: 'Zones',
  settlingInLabel: 'Settling in',
  settlingShort: 'Settling',
  daysUnit: (n) => (n === 1 ? '1 day' : `${n} days`),
  hoursUnit: (s) => `${s.replace(' h', '')} hours`,
  journeySummary: (dir, shift, days) =>
    `${dir}, ${shift.replace(' h', ' hours')}. Plan about ${days} ${days === 1 ? 'day' : 'days'} to feel fully settled.`,
  todayTitle: (dayLabel) => `Today (${dayLabel})`,
  next3Steps: 'Next 3 steps',
  ribbonTitle: 'Your day-by-day ribbon',
  ribbonSubtitleDesktop:
    'Gentle local windows from three days before departure through recovery after arrival.',
  ribbonSubtitleMobile: 'Tap any day to see exact sleep, daylight, and coffee windows.',
  legendSleep: 'Sleep',
  legendLight: 'Light',
  legendCaffeine: 'Caffeine cutoff',
  legendCaffeineShort: 'Caffeine',
  legendFlight: 'Flight',
  dayHeader: 'Day',
  todayPill: 'Today',
  flightLabel: 'Flight',
  dayLabel: (offset) => (offset === 0 ? 'Flight' : offset > 0 ? `Day +${offset}` : `Day ${offset}`),
  sleepRowLabel: 'Sleep',
  daylightRowLabel: 'Daylight',
  caffeineRowLabel: 'Caffeine cutoff',
  flightRowLabel: 'Flight',
  beforeTime: (t) => `Before ${t}`,
  stepMorningLight: (t) => `Step into morning light at ${t} for 45 minutes.`,
  stepEveningLight: (t) => `Seek bright evening light at ${t} for 45 minutes.`,
  stepSteadyLight: (t) => `Get natural daylight around ${t} for 45 minutes.`,
  stepCaffeine: (t) => `Enjoy your last coffee before ${t} local time.`,
  stepNoCaffeineGuidance: 'Stay hydrated with water or herbal tea through the afternoon.',
  stepSleep: (t) => `Wind down and aim for sleep around ${t}.`,
  disclaimerText:
    'Simulated, general wellness guidance only, not medical advice. Please check with a clinician if you take time-sensitive medication, are pregnant, or manage a sleep disorder.',

  emptyTitle: 'Nothing planned yet. Let’s start with your route.',
  emptySubtitle:
    'Share your departure and arrival cities to see a calm, day-by-day rhythm tailored to your flight.',
  startPlanning: 'Start planning',
  savedJourney: 'Saved journey',
  openSavedPlan: 'Open saved plan',
  clearSaved: 'Clear saved',
  openDemo: 'Open demo',

  errorBadge: 'A quick check',
  errorTitle: 'Hmm, that doesn’t look right. Let’s fix it together.',
  errorSubtitle: 'Pick the step below that matches what happened to jump right back in.',
  returnToForm: 'Return to form',
  errSameTitle: 'Same origin & destination',
  errSameBody: (city) =>
    `Both cities are set to ${city}, so there's no time-zone shift to plan around.`,
  errSameAction: 'Choose a different arrival city',
  errArrivalTitle: 'Arrival before departure',
  errArrivalBody:
    'Your landing time appears earlier than takeoff once we account for time zones.',
  errArrivalAction: 'Advance arrival date by 1 day',
  errSleepTitle: 'Missing sleep times',
  errSleepBody: 'We need your usual bedtime and wake time to anchor your rest windows.',
  errSleepAction: 'Add your usual sleep times',
  errStorageTitle: 'Browser storage unavailable',
  errStorageBody: 'We could not save your plan to this browser’s local storage.',
  errStorageRetry: 'Retry saving plan',

  directions: {
    eastbound: 'Eastbound',
    westbound: 'Westbound',
    same: 'Same time zone',
  },
  severities: {
    light: 'Light',
    moderate: 'Moderate',
    high: 'High',
  },
  errors: {
    missingCities: 'Please choose both an origin and a destination city.',
    sameCity: 'Origin and destination must be different cities.',
    missingFlightTimes: 'Please enter both departure and arrival dates and times.',
    arrivalBeforeDeparture:
      'Arrival time appears earlier than departure once time zones are accounted for.',
    durationTooShort: 'Flight duration must be at least 30 minutes.',
    durationTooLong: 'Flight duration looks longer than 36 hours. Please double-check your dates.',
    missingSleepTimes: 'Please enter both your usual bedtime and wake time.',
    invalidSleepTimes: 'Usual sleep window should be between 3 and 16 hours.',
  },

  toastSavedTitle: 'Plan saved to this browser',
  toastSavedDesc: 'You can reopen it anytime from the Empty & saved screen.',
  toastSaveErrorTitle: 'Could not save plan',
  toastSaveErrorDesc: 'Browser storage was blocked or full.',
  toastCalendarTitle: 'Calendar file downloaded',
  toastCalendarDesc: 'Import the .ics file into Apple, Google, or Outlook Calendar.',
  toastClearedTitle: 'Saved plan removed',
};

const KA: Translations = {
  brandName: 'Dawn Shift',
  brandSubtitle: 'Earth Voyage Hub',
  tools: 'ხელსაწყოები',
  toolWizard: 'ახალი გეგმის შექმნა',
  toolSampleEast: 'ნიმუში: ფრანკფურტი → ბანგკოკი',
  toolSampleWest: 'ნიმუში: თბილისი → ნიუ-იორკი',
  toolEmpty: 'ცარიელი და შენახული გვერდი',
  toolError: 'შეცდომების გზამკვლევი',
  heroBadge: 'ჯეტლეგის აღდგენის გეგმა',
  heroTitle: 'დაეშვით მხნედ, დაღლის გარეშე.',
  heroSubtitle:
    'გაგვიზიარეთ თქვენი ფრენა და ძილის რეჟიმი. ჩვენ შეგიქმნით დღეების მიხედვით მშვიდ გეგმას ძილის, დღის სინათლისა და ყავისთვის.',
  planMyAdjustment: 'დამიგეგმე ადაპტაცია',
  howItWorks: 'როგორ მუშაობს',
  privacyNote: 'უფასოა. რეგისტრაციის გარეშე. მონაცემები რჩება თქვენს ბრაუზერში.',
  sampleJourney: 'საცდელი მარშრუტი',
  viewSample: 'ნიმუში ნახვა',
  marqueeHeading: 'სად მიემგზავრებით?',
  marqueeSubheading: 'აირჩიეთ ქალაქი მარშრუტის, განთიადის ფერებისა და დღის გეგმის სანახავად.',
  destinationPreviewLabel: 'დანიშნულების ადგილი',
  routeMapAria: (originName, destName) => `ფრენის მარშრუტი: ${originName} – ${destName}`,
  takeoffSceneAria: (destName) => `განთიადის აფრენა: ${destName}`,
  skipIntro: 'გამოტოვება',
  closePreview: 'დანიშნულების დახურვა',
  recoveryHint: (days, directionText, severityText) =>
    `${severityText} ცვლილება (${directionText.toLowerCase()}) · სრული ადაპტაცია ~${days} დღე`,
  cuesHeading: 'სამი მარტივი მინიშნება თქვენი ბიოლოგიური საათისთვის',
  cuesSubtitle: 'ადგილობრივი დროები გაფრენამდე სამი დღით ადრე და ჩაფრენიდან ხუთი დღის განმავლობაში.',
  viewEmptyState: 'ცარიელი გვერდის ნახვა',
  sleepCardTitle: 'ძილის დრო',
  sleepCardSubtitle: 'მშვიდი ლურჯი ფანჯრები',
  sleepCardBody:
    'გაფრენამდე ეტაპობრივად შეცვალეთ ძილის დრო, რათა პირველი ღამე დანიშნულების ადგილას ბუნებრივად იგრძნოთ.',
  sleepCardTips: [
    'გადაწიეთ ძილის დრო დაახლოებით 1 საათით დღეში.',
    'ოთახი შეინარჩუნეთ ბნელი, მშვიდი და გრილი.',
    'მოერიდეთ ეკრანებს დაძინებამდე 30 წუთით ადრე.',
  ],
  lightCardTitle: 'დღის სინათლე',
  lightCardSubtitle: 'რბილი ოქროსფერი შუქი',
  lightCardBody:
    'გაიგეთ როდის გახვიდეთ დილის მზეზე ან მოარიდოთ თვალი შუქს, რომ რიტმი მარტივად გადაეწყოს.',
  lightCardTips: [
    'აღმოსავლეთით: მიიღეთ დილის სინათლე ჩასვლისთანავე.',
    'დასავლეთით: ეძებეთ საღამოს დღის შუქი.',
    'გაიკეთეთ მზის სათვალე, როცა შუქი ადაპტაციას უშლის ხელს.',
  ],
  caffeineCardTitle: 'კოფეინის ზღვარი',
  caffeineCardSubtitle: 'თბილი მარჯნისფერი შეხსენება',
  caffeineCardBody:
    'მიირთვით ყავა სწორ დროს ისე, რომ საღამოს ჩაძინება არ გაგიჭირდეთ.',
  caffeineCardTips: [
    'შეწყვიტეთ კოფეინი ძილამდე ~8 საათით ადრე.',
    'შეინარჩუნეთ დილის ყავა გაღვიძების ფანჯარაში.',
    'გაითვალისწინეთ ფარული კოფეინი ჩაიში, მატჩასა და კოლაში.',
  ],
  footerLeft: 'Earth Voyage Hub · Dawn Shift',
  footerRight: 'სიმულირებული ზოგადი რეკომენდაციები, არ წარმოადგენს სამედიცინო რჩევას.',
  navPlanButton: 'დაგეგმვა',
  heroStorySubtitle:
    'ძილის, დღის სინათლისა და ყავის მშვიდი ფანჯრები — თქვენს ფრენაზე მორგებული.',
  scrollCue: 'ჩამოსქროლეთ',
  hookStatement: 'თქვენი ბიოლოგიური საათი თვითმფრინავთან ერთად არ ეშვება.',
  hookSupport:
    'თვითმფრინავი სარტყლებს საათებში კვეთს, ორგანიზმის რიტმი კი ნაბიჯ-ნაბიჯ, დილიდან დილამდე ეწყობა.',
  storyKicker: 'როგორ გეხმარებათ Dawn Shift',
  storyHeading: 'სამი ნაბიჯი ბინდიდან განთიადამდე',
  storyStepPrefix: (n) => `0${n}`,
  teaserKicker: 'სწრაფი შემოწმება',
  teaserTitle: 'ნახეთ, რამდენად დიდია დროის სხვაობა',
  teaserOriginNote: 'თბილისიდან (TBS)',
  teaserDestinationLabel: 'აირჩიეთ დანიშნულების ქალაქი',
  teaserResultSentence: (shift, dir, days) =>
    `${shift}, ${dir}, სრულ ადაპტაციას ~${days} დღე დასჭირდება`,
  teaserSameZoneSentence: (shift) =>
    `${shift}, იგივე დროის სარტყელი — სტაბილური ძილი და სინათლე საკმარისია`,
  teaserBuildButton: 'სრული გეგმის შექმნა',
  finalCtaHeading: 'მზად ხართ უფრო მშვიდი დაფრენისთვის?',
  finalCtaSubtext:
    'გადააქციეთ ფრენის დროები ადგილობრივი ძილისა და სინათლის მარტივ გეგმად.',

  home: 'მთავარი',
  stepOf: (step, total) => `ნაბიჯი ${step} / ${total}`,
  quickSampleRoutes: 'სწრაფი ნიმუშები:',
  step1Title: 'სად მიფრინავთ?',
  step1Subtitle: 'დროის სარტყლებს ორივე ქალაქისთვის ავტომატურად განვსაზღვრავთ.',
  fromLabel: 'საიდან',
  toLabel: 'სად',
  searchCityPlaceholder: 'მოძებნეთ ქალაქი ან კოდი…',
  noCitiesFound: 'ქალაქი ვერ მოიძებნა',
  swapCities: 'ქალაქების გაცვლა',
  yourTimeShift: 'დროის ცვლილება',
  back: 'უკან',
  nextFlightTimes: 'შემდეგი: ფრენის დრო',

  step2Title: 'როდის მიფრინავთ?',
  step2Subtitle: 'შეიყვანეთ აფრენისა და დაფრენის ადგილობრივი თარიღი და დრო.',
  departureDate: 'გაფრენის თარიღი',
  departureTime: 'გაფრენის დრო',
  arrivalDate: 'ჩაფრენის თარიღი',
  arrivalTime: 'ჩაფრენის დრო',
  estimatedDuration: 'ფრენის სავარაუდო ხანგრძლივობა',
  nextSleepHabits: 'შემდეგი: ძილის ჩვევები',

  step3Title: 'თქვენი ძილის ჩვეული რიტმი',
  step3Subtitle: 'გაფრენამდე და ჩაფრენის შემდეგ მინიშნებებს თქვენს რეჟიმზე ვარგებთ.',
  usualBedtime: 'ჩვეული დაძინების დრო',
  usualWakeTime: 'ჩვეული გაღვიძების დრო',
  includeCaffeine: 'კოფეინის რეკომენდაციის ჩართვა',
  includeCaffeineDesc: 'ყოველდღიური ზღვარი მიზნობრივ ძილამდე ~8 საათით ადრე.',
  preFlightAdjustment: 'წინასწარი ადაპტაცია ფრენამდე',
  preFlightAdjustmentDesc: 'ძილის დროის ~1 საათით ცვლილება გაფრენამდე მაქსიმუმ 3 დღის განმავლობაში.',
  buildPlan: 'გეგმის შექმნა',

  loadingTitle: 'ვასწორებთ ბიოლოგიურ საათს...',
  loadingSubtitle: 'ვალაგებთ ძილის, დღის სინათლისა და ყავის ფანჯრებს.',
  loadingStatuses: [
    'ვკითხულობთ თქვენს მარშრუტს...',
    'ვასწორებთ ბიოლოგიურ საათს...',
    'ვარჩევთ საუკეთესო სინათლის ფანჯრებს...',
  ],
  viewPlan: 'გეგმის ნახვა',

  demoData: 'ნიმუში',
  yourPlan: 'თქვენი გეგმა',
  savePlan: 'გეგმის შენახვა',
  saved: 'შენახულია',
  addToCalendar: 'კალენდარში დამატება',
  print: 'ბეჭდვა',
  editRoute: 'შეცვლა',
  yourJourney: 'თქვენი მარშრუტი',
  directionLabel: 'მიმართულება',
  timeZonesLabel: 'სარტყელი',
  zonesShort: 'სხვაობა',
  settlingInLabel: 'ადაპტაცია',
  settlingShort: 'ადაპტაცია',
  daysUnit: (n) => `${n} დღე`,
  hoursUnit: (s) => `${s.replace(' h', '')} სთ`,
  journeySummary: (dir, shift, days) =>
    `${dir}, ${shift.replace(' h', ' საათი')}. სრული ადაპტაციისთვის გათვალეთ დაახლოებით ${days} დღე.`,
  todayTitle: (dayLabel) => `დღეს (${dayLabel})`,
  next3Steps: 'შემდეგი 3 ნაბიჯი',
  ribbonTitle: 'დღეების მიხედვით გეგმა',
  ribbonSubtitleDesktop:
    'ადგილობრივი დროის ფანჯრები გაფრენამდე სამი დღიდან სრულ ადაპტაციამდე.',
  ribbonSubtitleMobile: 'დააჭირეთ ნებისმიერ დღეს ძილის, სინათლისა და ყავის ზუსტი დროის სანახავად.',
  legendSleep: 'ძილი',
  legendLight: 'სინათლე',
  legendCaffeine: 'კოფეინის ზღვარი',
  legendCaffeineShort: 'კოფეინი',
  legendFlight: 'ფრენა',
  dayHeader: 'დღე',
  todayPill: 'დღეს',
  flightLabel: 'ფრენა',
  dayLabel: (offset) => (offset === 0 ? 'ფრენა' : offset > 0 ? `დღე +${offset}` : `დღე ${offset}`),
  sleepRowLabel: 'ძილი',
  daylightRowLabel: 'დღის სინათლე',
  caffeineRowLabel: 'კოფეინის ზღვარი',
  flightRowLabel: 'ფრენა',
  beforeTime: (t) => `${t}-მდე`,
  stepMorningLight: (t) => `გადით დილის სინათლეზე ${t}-ზე 45 წუთით.`,
  stepEveningLight: (t) => `მიიღეთ საღამოს სინათლე ${t}-ზე 45 წუთით.`,
  stepSteadyLight: (t) => `გადით ბუნებრივ სინათლეზე ${t}-ზე 45 წუთით.`,
  stepCaffeine: (t) => `ბოლო ყავა მიირთვით ${t}-მდე ადგილობრივი დროით.`,
  stepNoCaffeineGuidance: 'შუადღის შემდეგ მიიღეთ წყალი ან მცენარეული ჩაი.',
  stepSleep: (t) => `დამშვიდდით და დასაძინებლად მოემზადეთ ${t}-სთვის.`,
  disclaimerText:
    'სიმულირებული ზოგადი რეკომენდაციაა და არ წარმოადგენს სამედიცინო რჩევას. თუ იღებთ დროზე დამოკიდებულ მედიკამენტებს ან გაქვთ ძილის დარღვევა, მიმართეთ ექიმს.',

  emptyTitle: 'ჯერ გეგმა არ გაქვთ. დავიწყოთ მარშრუტით.',
  emptySubtitle:
    'მიუთითეთ გაფრენისა და ჩაფრენის ქალაქები, რათა მიიღოთ დღეების მიხედვით მშვიდი გეგმა.',
  startPlanning: 'დაგეგმვის დაწყება',
  savedJourney: 'შენახული მარშრუტი',
  openSavedPlan: 'შენახული გეგმის გახსნა',
  clearSaved: 'წაშლა',
  openDemo: 'ნიმუშის გახსნა',

  errorBadge: 'სწრაფი შემოწმება',
  errorTitle: 'რაღაც არ დაემთხვა. მოდით ერთად გავასწოროთ.',
  errorSubtitle: 'აირჩიეთ შესაბამისი ნაბიჯი ქვემოთ, რათა სწრაფად დაბრუნდეთ ფორმაში.',
  returnToForm: 'ფორმაზე დაბრუნება',
  errSameTitle: 'ერთი და იგივე ქალაქი',
  errSameBody: (city) =>
    `ორივე ველში არჩეულია ${city}, ამიტომ დროის სარტყლის სხვაობა არ არის.`,
  errSameAction: 'აირჩიეთ სხვა ჩაფრენის ქალაქი',
  errArrivalTitle: 'ჩაფრენა გაფრენამდეა',
  errArrivalBody:
    'დროის სარტყლების გათვალისწინებით ჩაფრენის დრო გაფრენაზე ადრე ჩანს.',
  errArrivalAction: 'ჩაფრენის თარიღის +1 დღით გადაწევა',
  errSleepTitle: 'ძილის დრო აკლია',
  errSleepBody: 'გვჭირდება თქვენი ჩვეული დაძინებისა და გაღვიძების დრო.',
  errSleepAction: 'დაამატეთ ძილის დროები',
  errStorageTitle: 'მეხსიერება მიუწვდომელია',
  errStorageBody: 'ბრაუზერის ლოკალურ მეხსიერებაში შენახვა ვერ მოხერხდა.',
  errStorageRetry: 'თავიდან შენახვა',

  directions: {
    eastbound: 'აღმოსავლეთით',
    westbound: 'დასავლეთით',
    same: 'იგივე სარტყელი',
  },
  severities: {
    light: 'მსუბუქი',
    moderate: 'საშუალო',
    high: 'მაღალი',
  },
  errors: {
    missingCities: 'გთხოვთ აირჩიოთ გაფრენის და ჩაფრენის ქალაქები.',
    sameCity: 'გაფრენის და ჩაფრენის ქალაქები განსხვავებული უნდა იყოს.',
    missingFlightTimes: 'გთხოვთ შეიყვანოთ გაფრენის და ჩაფრენის თარიღი და დრო.',
    arrivalBeforeDeparture:
      'დროის სარტყლების გათვალისწინებით ჩაფრენის დრო გაფრენაზე ადრე გამოდის.',
    durationTooShort: 'ფრენის ხანგრძლივობა უნდა იყოს მინიმუმ 30 წუთი.',
    durationTooLong: 'ფრენის ხანგრძლივობა 36 საათზე მეტია. გთხოვთ გადაამოწმოთ თარიღები.',
    missingSleepTimes: 'გთხოვთ მიუთითოთ დაძინების და გაღვიძების დრო.',
    invalidSleepTimes: 'ძილის ფანჯარა უნდა იყოს 3-დან 16 საათამდე.',
  },

  toastSavedTitle: 'გეგმა შენახულია ბრაუზერში',
  toastSavedDesc: 'მისი გახსნა ნებისმიერ დროს შეგიძლიათ ცარიელი/შენახული გვერდიდან.',
  toastSaveErrorTitle: 'შენახვა ვერ მოხერხდა',
  toastSaveErrorDesc: 'ბრაუზერის მეხსიერება შეზღუდულია ან სავსეა.',
  toastCalendarTitle: 'კალენდრის ფაილი ჩამოიტვირთა',
  toastCalendarDesc: 'გახსენით .ics ფაილი Apple, Google ან Outlook კალენდარში.',
  toastClearedTitle: 'შენახული გეგმა წაიშალა',
};

export function getCopy(lang: Language): Translations {
  return lang === 'ka' ? KA : EN;
}
