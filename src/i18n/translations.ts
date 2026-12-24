import type { LanguageCode, ProblemCategory, ComplaintStatus } from '../types/civic';

export interface TranslationStrings {
  brandName: string;
  brandSub: string;
  tagline: string;
  navHome: string;
  navExplore: string;
  navReport: string;
  navTrack: string;
  navAdmin: string;
  navMore: string;
  navAbout: string;
  navVolunteer: string;
  navCitizen: string;
  navRewards: string;
  navContact: string;
  navLogin: string;
  navLogout: string;
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  ctaReport: string;
  ctaExplore: string;
  ctaTrack: string;
  kpiTotal: string;
  kpiResolved: string;
  kpiPending: string;
  kpiVolunteers: string;
  kpiRewards: string;
  liveMapTitle: string;
  liveMapSubtitle: string;
  recentTitle: string;
  recentSubtitle: string;
  beforeAfterTitle: string;
  beforeAfterSubtitle: string;
  beforeLabel: string;
  afterLabel: string;
  workflowTitle: string;
  workflowSubtitle: string;
  rewardBannerTitle: string;
  rewardBannerDesc: string;
  basicRewardTitle: string;
  basicRewardDesc: string;
  highRewardTitle: string;
  highRewardDesc: string;
  viewWallet: string;
  joinVolunteer: string;
  submitComplaint: string;
  gpsCaptureBtn: string;
  gpsCaptured: string;
  duplicateWarningTitle: string;
  duplicateWarningDesc: string;
  authRequiredTitle: string;
  authRequiredDesc: string;
  signInGoogle: string;
  signInNameSubtitle: string;
  signInTab: string;
  signUpTab: string;
  fullNameLabel: string;
  fullNamePlaceholder: string;
  passwordLabel: string;
  passwordPlaceholder: string;
  signInBtn: string;
  createAccountBtn: string;
  orAdminLogin: string;
  trackPlaceholder: string;
  trackBtn: string;
  searchPlaceholder: string;
  allCategories: string;
  allStatuses: string;
  adminOnlyTitle: string;
  adminOnlyDesc: string;
  exportCsv: string;
  seedDemoBtn: string;
  verifyResolutionBtn: string;
  footerMission: string;
  footerTermsNotice: string;
  categories: Record<ProblemCategory, string>;
  statuses: Record<ComplaintStatus, string>;
  steps: string[];
}

export const TRANSLATIONS: Record<LanguageCode, TranslationStrings> = {
  en: {
    brandName: 'MISSION BADLEGA',
    brandSub: 'Ambernath',
    tagline: 'Transparent Civic Action Platform',
    navHome: 'Home',
    navExplore: 'Explore',
    navReport: 'Report',
    navTrack: 'Track',
    navAdmin: 'Admin',
    navMore: 'Pages',
    navAbout: 'About Mission',
    navVolunteer: 'Volunteer',
    navCitizen: 'Citizen Hub',
    navRewards: 'Rewards & Wallet',
    navContact: 'Contact Us',
    navLogin: 'Sign In',
    navLogout: 'Sign Out',
    heroEyebrow: 'Ambernath Municipal Transparency Initiative',
    heroTitle: 'Cleaner streets, safer wards, accountable action.',
    heroSubtitle:
      'Report potholes, garbage, water leaks, and broken streetlights with GPS evidence. Track every step from citizen upload to verified municipal repair and earn transparent rewards.',
    ctaReport: 'Report a Problem',
    ctaExplore: 'Explore Complaints',
    ctaTrack: 'Track Complaint',
    kpiTotal: 'Total Reported',
    kpiResolved: 'Resolved Issues',
    kpiPending: 'Pending Action',
    kpiVolunteers: 'Active Volunteers',
    kpiRewards: 'Rewards Distributed',
    liveMapTitle: 'Live Civic Issue Map',
    liveMapSubtitle: 'Interactive ward-level view across Ambernath East & West. Click any pin for status and photo evidence.',
    recentTitle: 'Verified Transformations',
    recentSubtitle: 'Real before-and-after municipal repairs verified by citizens and field volunteers.',
    beforeAfterTitle: 'Before & After Proof',
    beforeAfterSubtitle: 'Every resolved ticket requires photographic proof and citizen confirmation before rewards are credited.',
    beforeLabel: 'Before',
    afterLabel: 'After',
    workflowTitle: '8-Step Transparent Workflow',
    workflowSubtitle: 'Zero black boxes. Every citizen report moves through auditable verification gates.',
    rewardBannerTitle: 'Civic Participation Rewards',
    rewardBannerDesc: 'Verified contributions earn direct civic wallet credits subject to anti-fraud duplicate checks and available pool funds.',
    basicRewardTitle: 'Basic Verified Issue',
    basicRewardDesc: 'Genuine local report with GPS coordinates and clear photo evidence verified after repair.',
    highRewardTitle: 'High-Impact Contribution',
    highRewardDesc: 'Major public safety, drainage blockage, or recurring arterial road hazard verified by field team.',
    viewWallet: 'Open Rewards Wallet',
    joinVolunteer: 'Become a Volunteer',
    submitComplaint: 'Submit Civic Report',
    gpsCaptureBtn: 'Capture Live GPS',
    gpsCaptured: 'GPS Locked',
    duplicateWarningTitle: 'Possible Duplicate Detected',
    duplicateWarningDesc: 'A similar active complaint already exists within 150m. Duplicate entries are flagged during reward review.',
    authRequiredTitle: 'Sign in to submit verified reports',
    authRequiredDesc: 'Enter your name and password to access MISSION BADLEGA Ambernath.',
    signInGoogle: 'Continue with Google',
    signInNameSubtitle: 'Name & Password Login',
    signInTab: 'Sign In',
    signUpTab: 'Create Account',
    fullNameLabel: 'Full Name (or Username)',
    fullNamePlaceholder: 'e.g. Rahul Patil',
    passwordLabel: 'Password',
    passwordPlaceholder: 'Minimum 6 characters',
    signInBtn: 'Sign In',
    createAccountBtn: 'Create Account',
    orAdminLogin: 'Or Admin Login',
    trackPlaceholder: 'Enter ticket number (e.g. MBA-2026-1001)',
    trackBtn: 'Track Status',
    searchPlaceholder: 'Search by landmark, ward, or ticket...',
    allCategories: 'All Categories',
    allStatuses: 'All Statuses',
    adminOnlyTitle: 'Municipal Admin Access Required',
    adminOnlyDesc: 'Sign in with an authorized municipal administrator account to assign departments, approve rewards, and export reports.',
    exportCsv: 'Export Monthly CSV',
    seedDemoBtn: 'Load Ambernath Sample Data',
    verifyResolutionBtn: 'Confirm Resolution (Step 7)',
    footerMission: 'Connecting citizens, field volunteers, and municipal departments for a cleaner, safer, better Ambernath.',
    footerTermsNotice: 'This platform displays Google Maps features subject to Google Maps Platform Terms of Service and Privacy Policy.',
    categories: {
      roads: 'Road Damage & Potholes',
      garbage: 'Garbage & Sanitation',
      water: 'Water Supply',
      streetlights: 'Street Lights',
      drainage: 'Drainage Problems',
      electricity: 'Electricity Issues',
      safety: 'Public Safety',
      other: 'Other Civic Problems',
    },
    statuses: {
      reported: 'Reported',
      admin_verified: 'Admin Verified',
      assigned: 'Assigned',
      in_progress: 'In Progress',
      resolved: 'Resolved',
      citizen_verified: 'Citizen Verified',
      rewarded: 'Rewarded',
      rejected: 'Rejected',
    },
    steps: [
      'Citizen uploads complaint',
      'GPS location & photo recorded',
      'Admin verifies authenticity',
      'Assigned to department',
      'Department resolves issue',
      'Before & after photos uploaded',
      'Citizen verifies resolution',
      'Reward credited to wallet',
    ],
  },
  hi: {
    brandName: 'मिशन बदलेगा',
    brandSub: 'अंबरनाथ',
    tagline: 'पारदर्शी नागरिक सहभागिता मंच',
    navHome: 'होम',
    navExplore: 'शिकायतें देखें',
    navReport: 'शिकायत दर्ज करें',
    navTrack: 'ट्रैक करें',
    navAdmin: 'एडमिन',
    navMore: 'अन्य पृष्ठ',
    navAbout: 'मिशन के बारे में',
    navVolunteer: 'स्वयंसेवक',
    navCitizen: 'नागरिक केंद्र',
    navRewards: 'पुरस्कार वॉलेट',
    navContact: 'संपर्क करें',
    navLogin: 'लॉग इन',
    navLogout: 'लॉग आउट',
    heroEyebrow: 'अंबरनाथ नगरपालिका पारदर्शिता पहल',
    heroTitle: 'स्वच्छ सड़कें, सुरक्षित वार्ड, जवाबदेह कार्य।',
    heroSubtitle:
      'गड्ढे, कचरा, पानी रिसाव और बंद स्ट्रीट लाइट की शिकायत GPS और फोटो के साथ दर्ज करें। शिकायत से समाधान और पुरस्कार तक हर चरण को लाइव ट्रैक करें।',
    ctaReport: 'समस्या दर्ज करें',
    ctaExplore: 'शिकायतें देखें',
    ctaTrack: 'स्थिति ट्रैक करें',
    kpiTotal: 'कुल शिकायतें',
    kpiResolved: 'हल की गई समस्याएं',
    kpiPending: 'लंबित शिकायतें',
    kpiVolunteers: 'सक्रिय स्वयंसेवक',
    kpiRewards: 'कुल वितरित पुरस्कार',
    liveMapTitle: 'लाइव नागरिक समस्या मानचित्र',
    liveMapSubtitle: 'अंबरनाथ पूर्व और पश्चिम में दर्ज समस्याओं का इंटरैक्टिव मानचित्र। विवरण के लिए किसी भी पिन पर क्लिक करें।',
    recentTitle: 'सत्यापित बदलाव',
    recentSubtitle: 'नागरिकों और स्वयंसेवकों द्वारा सत्यापित पहले और बाद के कार्य।',
    beforeAfterTitle: 'पहले और बाद का प्रमाण',
    beforeAfterSubtitle: 'पुरस्कार जमा होने से पहले फोटो प्रमाण और नागरिक सत्यापन अनिवार्य है।',
    beforeLabel: 'पहले',
    afterLabel: 'बाद में',
    workflowTitle: '8-चरणीय पारदर्शी प्रक्रिया',
    workflowSubtitle: 'हर नागरिक शिकायत सत्यापन और जवाबदेही के स्पष्ट चरणों से गुजरती है।',
    rewardBannerTitle: 'नागरिक सहभागिता पुरस्कार',
    rewardBannerDesc: 'सत्यापित योगदान पर धोखाधड़ी जांच और उपलब्ध फंड के अनुसार वॉलेट पुरस्कार मिलता है।',
    basicRewardTitle: 'सत्यापित सामान्य शिकायत',
    basicRewardDesc: 'GPS और स्पष्ट फोटो प्रमाण के साथ स्थानीय समस्या का सत्यापित समाधान।',
    highRewardTitle: 'उच्च-प्रभाव योगदान',
    highRewardDesc: 'सार्वजनिक सुरक्षा, जलभराव या मुख्य सड़क की गंभीर समस्या का प्रमाणित सुधार।',
    viewWallet: 'पुरस्कार वॉलेट खोलें',
    joinVolunteer: 'स्वयंसेवक बनें',
    submitComplaint: 'शिकायत जमा करें',
    gpsCaptureBtn: 'लाइव GPS कैप्चर करें',
    gpsCaptured: 'GPS लॉक किया गया',
    duplicateWarningTitle: 'संभावित डुप्लिकेट शिकायत',
    duplicateWarningDesc: '150 मीटर के भीतर इसी श्रेणी की सक्रिय शिकायत पहले से मौजूद है।',
    authRequiredTitle: 'सत्यापित शिकायत के लिए साइन इन करें',
    authRequiredDesc: 'मिशन बदलेगा अंबरनाथ में लॉग इन करने के लिए अपना नाम और पासवर्ड दर्ज करें।',
    signInGoogle: 'Google के साथ जारी रखें',
    signInNameSubtitle: 'नाम और पासवर्ड लॉग इन',
    signInTab: 'साइन इन',
    signUpTab: 'नया खाता बनाएं',
    fullNameLabel: 'पूरा नाम (या यूज़रनेम)',
    fullNamePlaceholder: 'जैसे Rahul Patil',
    passwordLabel: 'पासवर्ड',
    passwordPlaceholder: 'कम से कम 6 अक्षर',
    signInBtn: 'लॉग इन करें',
    createAccountBtn: 'खाता बनाएं',
    orAdminLogin: 'या एडमिन लॉग इन',
    trackPlaceholder: 'टिकट नंबर दर्ज करें (जैसे MBA-2026-1001)',
    trackBtn: 'स्थिति जांचें',
    searchPlaceholder: 'वार्ड, स्थान या टिकट से खोजें...',
    allCategories: 'सभी श्रेणियां',
    allStatuses: 'सभी स्थितियां',
    adminOnlyTitle: 'एडमिन अनुमति आवश्यक',
    adminOnlyDesc: 'विभाग आवंटन, पुरस्कार स्वीकृति और मासिक रिपोर्ट के लिए अधिकृत एडमिन खाते से लॉग इन करें।',
    exportCsv: 'मासिक CSV डाउनलोड करें',
    seedDemoBtn: 'अंबरनाथ सैंपल डेटा लोड करें',
    verifyResolutionBtn: 'समाधान की पुष्टि करें (चरण 7)',
    footerMission: 'स्वच्छ, सुरक्षित और बेहतर अंबरनाथ के लिए नागरिकों, स्वयंसेवकों और प्रशासन को जोड़ने वाला मंच।',
    footerTermsNotice: 'यह मंच Google Maps Platform की सेवा शर्तों और गोपनीयता नीति के अधीन मैप्स दिखाता है।',
    categories: {
      roads: 'सड़क क्षति और गड्ढे',
      garbage: 'कचरा और स्वच्छता',
      water: 'जलापूर्ति',
      streetlights: 'स्ट्रीट लाइट',
      drainage: 'नाली की समस्या',
      electricity: 'बिजली से जुड़ी समस्याएं',
      safety: 'सार्वजनिक सुरक्षा',
      other: 'अन्य नागरिक समस्याएं',
    },
    statuses: {
      reported: 'दर्ज',
      admin_verified: 'एडमिन सत्यापित',
      assigned: 'आवंटित',
      in_progress: 'कार्य प्रगति पर',
      resolved: 'हल हुआ',
      citizen_verified: 'नागरिक सत्यापित',
      rewarded: 'पुरस्कृत',
      rejected: 'अस्वीकृत',
    },
    steps: [
      'नागरिक शिकायत अपलोड करता है',
      'GPS स्थान और फोटो दर्ज होते हैं',
      'एडमिन शिकायत सत्यापित करता है',
      'संबंधित विभाग को सौंपी जाती है',
      'विभाग समस्या का समाधान करता है',
      'पहले और बाद के फोटो अपलोड होते हैं',
      'नागरिक समाधान की पुष्टि करता है',
      'वॉलेट में पुरस्कार जमा होता है',
    ],
  },
  mr: {
    brandName: 'मिशन बदलेगा',
    brandSub: 'अंबरनाथ',
    tagline: 'पारदर्शक नागरी सहभाग मंच',
    navHome: 'मुख्यपृष्ठ',
    navExplore: 'तक्रारी पहा',
    navReport: 'तक्रार नोंदवा',
    navTrack: 'मागोवा घ्या',
    navAdmin: 'प्रशासन',
    navMore: 'इतर पृष्ठे',
    navAbout: 'मिशनबद्दल',
    navVolunteer: 'स्वयंसेवक',
    navCitizen: 'नागरिक केंद्र',
    navRewards: 'बक्षीस वॉलेट',
    navContact: 'संपर्क करा',
    navLogin: 'लॉग इन',
    navLogout: 'लॉग आउट',
    heroEyebrow: 'अंबरनाथ नगरपालिका पारदर्शकता उपक्रम',
    heroTitle: 'स्वच्छ रस्ते, सुरक्षित प्रभाग, जबाबदार कामकाज.',
    heroSubtitle:
      'खड्डे, कचरा, पाणी गळती आणि बंद पथदिव्यांची तक्रार GPS व फोटोंसह नोंदवा. तक्रार नोंदणीपासून निवारणापर्यंत प्रत्येक टप्पा पारदर्शकपणे पहा आणि बक्षिसे मिळवा.',
    ctaReport: 'समस्या नोंदवा',
    ctaExplore: 'तक्रारी पहा',
    ctaTrack: 'तक्रार ट्रॅक करा',
    kpiTotal: 'एकूण तक्रारी',
    kpiResolved: 'सुटलेल्या समस्या',
    kpiPending: 'प्रलंबित तक्रारी',
    kpiVolunteers: 'सक्रिय स्वयंसेवक',
    kpiRewards: 'एकूण वितरित बक्षिसे',
    liveMapTitle: 'थेट नागरी समस्या नकाशा',
    liveMapSubtitle: 'अंबरनाथ पूर्व आणि पश्चिमेकडील तक्रारींचा संवादात्मक नकाशा. तपशिलासाठी पिनवर क्लिक करा.',
    recentTitle: 'पडताळलेले बदल',
    recentSubtitle: 'नागरिक आणि स्वयंसेवकांनी पडताळलेली पूर्वीची आणि नंतरची कामे.',
    beforeAfterTitle: 'पूर्वी व नंतरचे पुरावे',
    beforeAfterSubtitle: 'बक्षीस जमा होण्यापूर्वी फोटो पुरावा आणि नागरिकांची पडताळणी अनिवार्य आहे.',
    beforeLabel: 'पूर्वी',
    afterLabel: 'नंतर',
    workflowTitle: '८-टप्प्यांची पारदर्शक कार्यपद्धती',
    workflowSubtitle: 'प्रत्येक नागरी तक्रार पडताळणीच्या स्पष्ट टप्प्यांमधून पुढे जाते.',
    rewardBannerTitle: 'नागरी सहभाग बक्षिसे',
    rewardBannerDesc: 'डुप्लिकेट तपासणी आणि उपलब्ध निधीनुसार पडताळलेल्या तक्रारींसाठी वॉलेटमध्ये बक्षीस जमा होते.',
    basicRewardTitle: 'मूलभूत पडताळलेली तक्रार',
    basicRewardDesc: 'GPS आणि स्पष्ट फोटोंसह स्थानिक समस्येचे यशस्वी निवारण.',
    highRewardTitle: 'उच्च-प्रभाव योगदान',
    highRewardDesc: 'सार्वजनिक सुरक्षा, गटार तुंबणे किंवा मुख्य रस्त्यावरील गंभीर समस्येची दुरुस्ती.',
    viewWallet: 'बक्षीस वॉलेट पहा',
    joinVolunteer: 'स्वयंसेवक बना',
    submitComplaint: 'तक्रार सादर करा',
    gpsCaptureBtn: 'थेट GPS घ्या',
    gpsCaptured: 'GPS नोंदवले गेले',
    duplicateWarningTitle: 'संभाव्य डुप्लिकेट तक्रार आढळली',
    duplicateWarningDesc: '१५० मीटर परिसरात याच प्रकारची सक्रिय तक्रार आधीच नोंदवली गेली आहे.',
    authRequiredTitle: 'तक्रार नोंदणीसाठी साइन इन करा',
    authRequiredDesc: 'मिशन बदलेगा अंबरनाथमध्ये लॉग इन करण्यासाठी तुमचे नाव आणि पासवर्ड प्रविष्ट करा.',
    signInGoogle: 'Google सह पुढे जा',
    signInNameSubtitle: 'नाव आणि पासवर्ड लॉग इन',
    signInTab: 'साइन इन',
    signUpTab: 'नवीन खाते तयार करा',
    fullNameLabel: 'पूर्ण नाव (किंवा युझरनेम)',
    fullNamePlaceholder: 'उदा. Rahul Patil',
    passwordLabel: 'पासवर्ड',
    passwordPlaceholder: 'किमान ६ अक्षरे',
    signInBtn: 'लॉग इन करा',
    createAccountBtn: 'खाते तयार करा',
    orAdminLogin: 'किंवा प्रशासन लॉग इन',
    trackPlaceholder: 'तिकीट क्रमांक प्रविष्ट करा (उदा. MBA-2026-1001)',
    trackBtn: 'स्थिती पहा',
    searchPlaceholder: 'प्रभाग, ठिकाण किंवा तिकीट शोधा...',
    allCategories: 'सर्व श्रेणी',
    allStatuses: 'सर्व स्थिती',
    adminOnlyTitle: 'प्रशासकीय प्रवेश आवश्यक',
    adminOnlyDesc: 'विभाग नेमणूक, बक्षीस मंजुरी आणि मासिक अहवालासाठी अधिकृत प्रशासन खात्याने लॉग इन करा.',
    exportCsv: 'मासिक CSV डाउनलोड करा',
    seedDemoBtn: 'अंबरनाथ नमुना डेटा लोड करा',
    verifyResolutionBtn: 'निवारणाची पुष्टी करा (टप्पा ७)',
    footerMission: 'स्वच्छ, सुरक्षित आणि उत्तम अंबरनाथसाठी नागरिक, स्वयंसेवक आणि प्रशासनाला जोडणारे व्यासपीठ.',
    footerTermsNotice: 'या व्यासपीठावर Google Maps Platform च्या सेवा अटी आणि गोपनीयता धोरणाअंतर्गत नकाशे दाखवले जातात.',
    categories: {
      roads: 'रस्त्यांची दुरवस्था व खड्डे',
      garbage: 'कचरा व स्वच्छता',
      water: 'पाणीपुरवठा',
      streetlights: 'पथदिवे',
      drainage: 'गटार समस्या',
      electricity: 'वीजविषयक समस्या',
      safety: 'सार्वजनिक सुरक्षा',
      other: 'इतर नागरी समस्या',
    },
    statuses: {
      reported: 'नोंदवलेली',
      admin_verified: 'प्रशासन पडताळलेली',
      assigned: 'विभागाकडे सोपवलेली',
      in_progress: 'काम सुरू',
      resolved: 'सुटलेली',
      citizen_verified: 'नागरिक पडताळलेली',
      rewarded: 'बक्षीस प्राप्त',
      rejected: 'नाकारलेली',
    },
    steps: [
      'नागरिक तक्रार अपलोड करतो',
      'GPS ठिकाण व फोटो नोंदवले जातात',
      'प्रशासन तक्रारीची पडताळणी करते',
      'संबंधित विभागाकडे तक्रार जाते',
      'विभाग समस्येचे निवारण करतो',
      'पूर्वी आणि नंतरचे फोटो अपलोड होतात',
      'नागरिक कामाची खात्री करतो',
      'बक्षीस रक्कम वॉलेटमध्ये जमा होते',
    ],
  },
};
