import { MedicineCategory } from "@/types/medicine";

export type SupportedLanguage = "en" | "hi" | "bn" | "ne";

export interface LanguageOption {
  code: SupportedLanguage;
  shortCode: string;
  label: string;
  nativeName: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: "en", shortCode: "EN", label: "English", nativeName: "English" },
  { code: "hi", shortCode: "हिं", label: "Hindi", nativeName: "हिन्दी" },
  { code: "bn", shortCode: "বাং", label: "Bengali", nativeName: "বাংলা" },
  { code: "ne", shortCode: "ने", label: "Nepali", nativeName: "नेपाली" },
];

export interface TranslationDictionary {
  meta: {
    englishMedsNote: string;
    selectLanguage: string;
  };
  nav: {
    deliveryPromise: string;
    acrossSiliguri: string;
    freeDeliveryAbove: string;
    trackMyOrder: string;
    whatsappEmailUpdates: string;
    siliguriArea: string;
    change: string;
    hoursBadge: string;
    trackOrder: string;
    uploadRx: string;
    uploadRxShort: string;
    rxAttached: string;
    rxShortCount: string;
    requestMedicine: string;
    cart: string;
    backToStore: string;
    storeShort: string;
  };
  hero: {
    badge: string;
    titlePrefix: string;
    titleHighlight: string;
    subtitle: string;
    searchPlaceholder: string;
    clearSearchAria: string;
    uploadPrescription: string;
    addUnlistedMedicine: string;
    instantMatchesFor: string;
    viewInCatalog: string;
    clear: string;
    notListedTitle: string;
    notListedDesc: string;
    requestCustomShort: string;
    moreMatchingBelow: string;
    step1Title: string;
    step1Desc: string;
    step2Title: string;
    step2Desc: string;
    step3Title: string;
    step3Desc: string;
    coverageOverline: string;
    slaCheckerTitle: string;
    deliveryAddressLabel: string;
    detectingLocation: string;
    useCurrentLocation: string;
    detectedLocationOverline: string;
    switchBackGps: string;
    serviceableHeadline: string;
    deliveringDirectlyTo: string;
    deliveringTo: string;
    selectLocation: string;
    enterAddressPlaceholder: string;
    pincodePlaceholder: string;
    saveLocation: string;
    countdownNote: string;
    slaTimeValue: string;
    slaLabel: string;
    genuineValue: string;
    genuineLabel: string;
    freeOrderLabel: string;
    youCanAlsoOrderVia: string;
    whatsappOrder: string;
    callOrder: string;
  };
  catalog: {
    categories: Record<MedicineCategory, string>;
    hideRxOnly: string;
    allAvailableMedicines: string;
    resetFilters: string;
    emptyTitle: string;
    emptyDesc: string;
    addCustomToOrder: string;
    add: string;
    off: string;
    popular: string;
    rxRequired: string;
    bannerOverline: string;
    bannerTitle: string;
    bannerDesc: string;
    requestCustomBtn: string;
    viewCartAndOrder: string;
    item: string;
    items: string;
  };
  footer: {
    desc: string;
    licensedDispensing: string;
    deliveryWithin12Hours: string;
    codAndUpi: string;
    rightsReserved: string;
    deliveryPolicy: string;
    terms: string;
    privacy: string;
    trackOrder: string;
    admin: string;
    founderLabel: string;
    emailLabel: string;
  };
  productModal: {
    genericComposition: string;
    mrp: string;
    save: string;
    packaging: string;
    inStock: string;
    outOfStock: string;
    delivered12Hours: string;
    rxLawTitle: string;
    rxLawBody: string;
    overviewTitle: string;
    manufacturerBrand: string;
    dosageForm: string;
    genuineStock: string;
    close: string;
    addToCart: string;
    addAnother: string;
  };
  cartDrawer: {
    medicineCart: string;
    checkoutTitle: string;
    orderPlacedTitle: string;
    freeAbove: string;
    emptyTitle: string;
    emptyDesc: string;
    uploadRxBtn: string;
    requestUnlistedBtn: string;
    unlockedFreeDelivery: string;
    addMoreForFree: string;
    moreForFreeEnd: string;
    unlistedCustomHeader: string;
    qty: string;
    rxFilesHeader: string;
    slaNote: string;
    rxWarningCheckout: string;
    customerNameLabel: string;
    customerNamePlaceholder: string;
    phoneLabel: string;
    phonePlaceholder: string;
    emailLabel: string;
    gpsTitle: string;
    gpsDesc: string;
    pinGps: string;
    detecting: string;
    map: string;
    areaLabel: string;
    pincodeLabel: string;
    addressLabel: string;
    addressPlaceholder: string;
    landmarkLabel: string;
    landmarkPlaceholder: string;
    instructionsLabel: string;
    instructionsPlaceholder: string;
    paymentHeading: string;
    codTitle: string;
    codDesc: string;
    upiTitle: string;
    upiDesc: string;
    exactPayable: string;
    pendingVerification: string;
    scanAnyUpi: string;
    generatingQr: string;
    merchantUpiId: string;
    copyUpiId: string;
    copied: string;
    directPayTitle: string;
    payWithPhonePe: string;
    otherUpiApps: string;
    tapToPayNote: string;
    dynamicUpiPayment: string;
    saveQrCode: string;
    directPayOnMobile: string;
    prefilledNote: string;
    verificationPolicyTitle: string;
    verificationPolicyBody: string;
    submitUtrLabel: string;
    submitUtrBtn: string;
    submitting: string;
    utrSuccessMsg: string;
    codReadyNote: string;
    orderDetails: string;
    unlistedTag: string;
    quoteTbd: string;
    totalAmount: string;
    subtotal: string;
    confirmedByPharmacist: string;
    deliveryFeeLabel: string;
    free: string;
    totalPayable: string;
    tbd: string;
    proceedCheckout: string;
    back: string;
    placingOrder: string;
    placeOrder: string;
    continueBrowsing: string;
    orderHeadingPrefix: string;
    paymentCodPrefix: string;
    payViaMobileLabel: string;
    copyMobileNo: string;
    copiedMobile: string;
    paySafeTitle: string;
    paySafeBody: string;
  };
  customModal: {
    title: string;
    subtitle: string;
    nameLabel: string;
    quantityLabel: string;
    noteLabel: string;
    notePlaceholder: string;
    infoBanner: string;
    cancel: string;
    addedToOrder: string;
    addToOrder: string;
  };
  rxModal: {
    title: string;
    subtitle: string;
    notesLabel: string;
    notesPlaceholder: string;
    policyTitle: string;
    policyBullet1: string;
    policyBullet2: string;
    policyBullet3: string;
    saveKeepBrowsing: string;
    cancel: string;
    proceedToOrder: string;
    attachMore: string;
    attachRequired: string;
    uploadPhotoOrPdf: string;
    uploaderHint: string;
    camera: string;
    processing: string;
    chooseFile: string;
    pdfDoc: string;
    rxPhoto: string;
  };
  trackOrder: {
    badge: string;
    title: string;
    subtitle: string;
    placeholder: string;
    trackBtn: string;
    orderHash: string;
    placedOn: string;
    totalPayable: string;
    slaTitle: string;
    confirmedOn: string;
    promisedDeliveryBefore: string;
    overdueMsg: string;
    timeRemaining: string;
    pendingReviewMsg: string;
    deliveryAddress: string;
    orderedMedicines: string;
    steps: {
      placed: { label: string; desc: string };
      review: { label: string; desc: string };
      confirmed: { label: string; desc: string };
      preparing: { label: string; desc: string };
      packed: { label: string; desc: string };
      outForDelivery: { label: string; desc: string };
      delivered: { label: string; desc: string };
    };
  };
}

export const TRANSLATIONS: Record<SupportedLanguage, TranslationDictionary> = {
  en: {
    meta: {
      englishMedsNote: "Medicine names & medical details stay in English",
      selectLanguage: "Select Language",
    },
    nav: {
      deliveryPromise: "Delivery within 12 Hours",
      acrossSiliguri: "across Siliguri",
      freeDeliveryAbove: "Free delivery on orders above ₹499",
      trackMyOrder: "Track My Order",
      whatsappEmailUpdates: "WhatsApp & Email Updates",
      siliguriArea: "Siliguri Area:",
      change: "Change",
      hoursBadge: "12 Hours",
      trackOrder: "Track Order",
      uploadRx: "Upload Rx",
      uploadRxShort: "Add Rx",
      rxAttached: "Rx Attached",
      rxShortCount: "Rx",
      requestMedicine: "Request Medicine",
      cart: "Cart",
      backToStore: "Back to Store",
      storeShort: "Store",
    },
    hero: {
      badge: "Siliguri's Local Online Pharmacy",
      titlePrefix: "Get medicines fast",
      titleHighlight: "within 12 hours in Siliguri",
      subtitle: "Search medicines or upload your doctor's prescription.",
      searchPlaceholder: "Search for Medicine (e.g. Dolo 650, Pan 40)...",
      clearSearchAria: "Clear search",
      uploadPrescription: "Upload Prescription",
      addUnlistedMedicine: "Can't find medicine? Type name here",
      instantMatchesFor: "Instant Matches for",
      viewInCatalog: "View in catalog ↓",
      clear: "Clear",
      notListedTitle: "Not listed in catalog? We still deliver",
      notListedDesc: "Add it as a custom request and we will arrange it for you.",
      requestCustomShort: "Request",
      moreMatchingBelow: "more matching medicines in catalog below ↓",
      step1Title: "Search or Upload Rx",
      step1Desc: "Pick medicine or upload photo",
      step2Title: "Add Address & GPS",
      step2Desc: "Siliguri area & phone number",
      step3Title: "Pay COD / UPI",
      step3Desc: "Delivered in 12 hours",
      coverageOverline: "Siliguri Local Coverage",
      slaCheckerTitle: "Serviceability & SLA Checker",
      deliveryAddressLabel: "Delivery Address / Coverage Area",
      detectingLocation: "Detecting Current Location...",
      useCurrentLocation: "Use Current Location",
      detectedLocationOverline: "Current Detected Location",
      switchBackGps: "Switch back to detected GPS location",
      serviceableHeadline: "Serviceable: Delivery within 12 Hours",
      deliveringDirectlyTo: "Delivering directly to your location in",
      deliveringTo: "Delivering to",
      selectLocation: "Select Location",
      enterAddressPlaceholder: "Enter area, street or house no.",
      pincodePlaceholder: "Pincode",
      saveLocation: "Save",
      countdownNote:
        "12-Hour delivery countdown begins once order is confirmed and prescription (if required) is verified by our pharmacist.",
      slaTimeValue: "12 Hours",
      slaLabel: "Fixed SLA",
      genuineValue: "100%",
      genuineLabel: "Genuine Meds",
      freeOrderLabel: "Orders ₹499+",
      youCanAlsoOrderVia: "You can also order via",
      whatsappOrder: "WhatsApp",
      callOrder: "Call",
    },
    catalog: {
      categories: {
        All: "All",
        "Fever & Pain": "Fever & Pain",
        "Cold & Cough": "Cold & Cough",
        "Gastric & Digestion": "Gastric & Digestion",
        "Diabetes Care": "Diabetes Care",
        "Heart & BP": "Heart & BP",
        "Vitamins & Wellness": "Vitamins & Wellness",
        "Antibiotics (Rx)": "Antibiotics (Rx)",
        "Skin & First Aid": "Skin & First Aid",
        "Baby & Mother Care": "Baby & Mother Care",
      },
      hideRxOnly: "Hide Rx-only medicines",
      allAvailableMedicines: "All Available Medicines",
      resetFilters: "Reset filters",
      emptyTitle: "Need this medicine? We still deliver it within 12 hours!",
      emptyDesc:
        "Add it as a custom medicine request and our Siliguri pharmacist will confirm & deliver it right to your home.",
      addCustomToOrder: "Add Custom Medicine to Order",
      add: "Add",
      off: "off",
      popular: "Popular",
      rxRequired: "Rx Required",
      bannerOverline: "All Medicines Available in Siliguri",
      bannerTitle: "Can't find a specific tablet, syrup, or prescription item?",
      bannerDesc:
        "Type any medicine name or upload your prescription slip. We deliver within 12 hours across Siliguri with Cash on Delivery or Dynamic UPI QR.",
      requestCustomBtn: "Request Custom Medicine",
      viewCartAndOrder: "View Cart & Order",
      item: "item",
      items: "items",
    },
    footer: {
      desc: "Licensed local online pharmacy serving Siliguri, West Bengal. Registered pharmacist dispensing, verified batch medicines, and guaranteed delivery within 12 hours.",
      licensedDispensing: "Licensed Siliguri Dispensing",
      deliveryWithin12Hours: "Delivery Within 12 Hours",
      codAndUpi: "COD & Dynamic UPI QR",
      rightsReserved: "MED GHAR (medghar.in). All rights reserved.",
      deliveryPolicy: "12-Hour Delivery Policy",
      terms: "Terms & Conditions",
      privacy: "Privacy Policy",
      trackOrder: "Track Order",
      admin: "Admin",
      founderLabel: "Founder:",
      emailLabel: "Email:",
    },
    productModal: {
      genericComposition: "Generic Composition:",
      mrp: "MRP",
      save: "Save",
      packaging: "Packaging:",
      inStock: "In Stock",
      outOfStock: "Out of Stock",
      delivered12Hours: "Delivered within 12 Hours",
      rxLawTitle: "Prescription Verification Mandated by Law",
      rxLawBody:
        "This is a Schedule Prescription Drug. Under Drugs and Cosmetics Act regulations, a valid doctor's prescription must be uploaded or presented before dispatch. Our Siliguri registered pharmacist will review it before confirming your order.",
      overviewTitle: "Product Overview & Indications",
      manufacturerBrand: "Manufacturer / Brand",
      dosageForm: "Dosage Form",
      genuineStock: "Genuine Siliguri stock",
      close: "Close",
      addToCart: "Add to Cart",
      addAnother: "Add Another",
    },
    cartDrawer: {
      medicineCart: "Medicine Cart",
      checkoutTitle: "Siliguri 12-Hour Checkout",
      orderPlacedTitle: "Order Placed Successfully",
      freeAbove: "Free above ₹499",
      emptyTitle: "Your cart is empty",
      emptyDesc:
        "Search medicines, upload prescription, or type any medicine name manually.",
      uploadRxBtn: "Upload Prescription (Rx)",
      requestUnlistedBtn: "Type Any Medicine Name",
      unlockedFreeDelivery: "You unlocked FREE Delivery within 12 Hours!",
      addMoreForFree: "Add",
      moreForFreeEnd: "more for FREE delivery (₹40 standard local fee).",
      unlistedCustomHeader: "Custom Medicine Requests",
      qty: "Qty",
      rxFilesHeader: "Prescription Files Attached",
      slaNote:
        "12-hour delivery starts after order & Rx verification. Orders placed at or after 8:00 PM are delivered by 12:00 PM next day.",
      rxWarningCheckout:
        "Your cart contains Rx (Prescription) drugs. Our registered Siliguri pharmacist will review your prescription before dispatch.",
      customerNameLabel: "Customer Name *",
      customerNamePlaceholder: "e.g. Rahul Sharma",
      phoneLabel: "Mobile / WhatsApp (10 digits) *",
      phonePlaceholder: "e.g. 9832012345",
      emailLabel: "Email (Optional, For Order Receipt)",
      gpsTitle: "GPS Delivery Pin (Recommended)",
      gpsDesc: "Pinpoints your exact doorstep for local Siliguri riders.",
      pinGps: "Pin GPS",
      detecting: "Detecting...",
      map: "Map",
      areaLabel: "Siliguri Area / Ward *",
      pincodeLabel: "Pincode *",
      addressLabel: "Complete House / Flat / Street Address *",
      addressPlaceholder: "House/Flat No., Building, Lane / Ward...",
      landmarkLabel: "Landmark (Optional)",
      landmarkPlaceholder: "e.g. Near Vega Circle, City Centre",
      instructionsLabel: "Delivery Instructions (Optional)",
      instructionsPlaceholder: "e.g. Call before arrival / leave at gate",
      paymentHeading: "Select Payment Method (2 Options)",
      codTitle: "1. Cash on Delivery (COD)",
      codDesc: "Pay cash when our executive delivers your order.",
      upiTitle: "2. UPI QR Code",
      upiDesc: "Scan QR with GPay, PhonePe, Paytm, BHIM.",
      exactPayable: "Exact Payable:",
      pendingVerification: "Pending Verification",
      scanAnyUpi: "Scan via Any UPI App",
      generatingQr: "Generating QR...",
      merchantUpiId: "Merchant UPI ID:",
      copyUpiId: "Copy UPI ID",
      copied: "Copied!",
      directPayTitle: "Direct Pay via Mobile UPI App:",
      payWithPhonePe: "Pay with PhonePe",
      otherUpiApps: "⚡ Other UPI Apps",
      tapToPayNote: "Tap button on mobile to pay directly, or scan the QR code from another device.",
      dynamicUpiPayment: "Dynamic UPI Payment",
      saveQrCode: "Save QR Code",
      directPayOnMobile: "Direct Pay on your Mobile:",
      prefilledNote: "Click above to open PhonePe / GPay with exact amount prefilled automatically.",
      verificationPolicyTitle: "Verification Policy:",
      verificationPolicyBody:
        "After completing payment in your UPI app, submit the 12-digit UTR below so our admin can verify against bank records.",
      submitUtrLabel: "Submit 12-Digit UPI UTR / Transaction Reference Number",
      submitUtrBtn: "Submit UTR",
      submitting: "Submitting...",
      utrSuccessMsg: "UTR reference submitted successfully! Admin will verify.",
      codReadyNote:
        "Keep exact cash ready at your doorstep. Our executive will mark payment collected upon hand-off.",
      orderDetails: "Order Details",
      unlistedTag: "(Custom)",
      quoteTbd: "Quote TBD",
      totalAmount: "Total Amount",
      subtotal: "Subtotal",
      confirmedByPharmacist: "Confirmed by Pharmacist",
      deliveryFeeLabel: "Siliguri Delivery Fee (Within 12 Hours)",
      free: "FREE",
      totalPayable: "Total Payable",
      tbd: "TBD",
      proceedCheckout: "Proceed to 12-Hour Checkout",
      back: "Back",
      placingOrder: "Placing Order...",
      placeOrder: "Place Order",
      continueBrowsing: "Continue Browsing",
      orderHeadingPrefix: "Order #",
      paymentCodPrefix: "Payment: Cash on Delivery",
      payViaMobileLabel: "PhonePe / GPay Mobile No.:",
      copyMobileNo: "Copy Mobile No.",
      copiedMobile: "Number Copied!",
      paySafeTitle: "How to Pay Safely (Zero Decline):",
      paySafeBody: "Open PhonePe, GPay, or Paytm and pay via Mobile Number, UPI ID, or Scan/Gallery QR above — direct browser links are blocked by UPI apps for security.",
    },
    customModal: {
      title: "Type Medicine Name to Order",
      subtitle: "Delivered in Siliguri within 12 Hours",
      nameLabel: "Medicine Name, Strength & Dosage Form *",
      quantityLabel: "Quantity",
      noteLabel: "Packaging / Note (Optional)",
      notePlaceholder: "e.g. 1 strip of 10 tablets / 100ml syrup",
      infoBanner:
        "Our local Siliguri pharmacist verifies availability immediately and sends quotation details. Pay via Cash on Delivery or UPI Dynamic QR at your doorstep.",
      cancel: "Cancel",
      addedToOrder: "Added to Order",
      addToOrder: "Add to Order",
    },
    rxModal: {
      title: "Upload Doctor Prescription (Rx)",
      subtitle: "Delivered within 12 Hours in Siliguri after approval",
      notesLabel: "Doctor Instructions or Dosage Notes (Optional)",
      notesPlaceholder: "e.g. Please provide for 10 days / call before packing...",
      policyTitle: "Pharmacist Verification & 12-Hour SLA Policy:",
      policyBullet1: "Our registered Siliguri pharmacist verifies your doctor's prescription before dispensing.",
      policyBullet2:
        "The 12-hour delivery commitment begins immediately upon order confirmation and prescription approval.",
      policyBullet3: "Pay via Cash on Delivery or UPI Dynamic QR at your doorstep.",
      saveKeepBrowsing: "Save & Keep Browsing",
      cancel: "Cancel",
      proceedToOrder: "Proceed to Order",
      attachMore: "Attach More Prescription Pages",
      attachRequired: "Attach Doctor Prescription (Required for Schedule Drugs)",
      uploadPhotoOrPdf: "Upload Doctor Prescription (Photo or PDF)",
      uploaderHint:
        "JPG, PNG, WebP or PDF. Reviewed by our registered Siliguri pharmacist before dispatch.",
      camera: "Camera",
      processing: "Processing...",
      chooseFile: "Choose File / Photo",
      pdfDoc: "PDF Document",
      rxPhoto: "Rx Photo",
    },
    trackOrder: {
      badge: "Delivery within 12 Hours • Siliguri Tracking",
      title: "Track Your Medicine Delivery",
      subtitle:
        "Enter your Order ID (found in your order receipt or confirmation message) to view live status and delivery countdown.",
      placeholder: "e.g. MED-82910",
      trackBtn: "Track Order",
      orderHash: "Order #",
      placedOn: "Placed on",
      totalPayable: "Total Payable",
      slaTitle: "12-Hour Siliguri Delivery SLA Commitment",
      confirmedOn: "Order confirmed on",
      promisedDeliveryBefore: "Promised delivery before:",
      overdueMsg: "Slightly delayed — priority dispatch active",
      timeRemaining: "remaining",
      pendingReviewMsg:
        "12-hour timer begins automatically once order confirmation & pharmacist Rx check finish.",
      deliveryAddress: "Delivery Address",
      orderedMedicines: "Ordered Medicines",
      steps: {
        placed: { label: "Order Placed", desc: "Order details received" },
        review: { label: "Prescription Review", desc: "Pharmacist verification" },
        confirmed: { label: "Order Confirmed", desc: "12-Hour SLA clock active" },
        preparing: { label: "Preparing Order", desc: "Batch picking & QC" },
        packed: { label: "Order Packed", desc: "Tamper-evident sealed" },
        outForDelivery: { label: "Out for Delivery", desc: "En route to Siliguri address" },
        delivered: { label: "Delivered", desc: "Safely handed over" },
      },
    },
  },

  hi: {
    meta: {
      englishMedsNote: "दवाइयों के नाम और विवरण हमेशा English में ही रहेंगे",
      selectLanguage: "भाषा चुनें",
    },
    nav: {
      deliveryPromise: "12 घंटे में डिलीवरी",
      acrossSiliguri: "पूरे सिलीगुड़ी में",
      freeDeliveryAbove: "₹499 से अधिक के ऑर्डर पर मुफ्त डिलीवरी",
      trackMyOrder: "मेरा ऑर्डर ट्रैक करें",
      whatsappEmailUpdates: "WhatsApp और ईमेल अपडेट्स",
      siliguriArea: "सिलीगुड़ी क्षेत्र:",
      change: "बदलें",
      hoursBadge: "12 घंटे",
      trackOrder: "ऑर्डर ट्रैक",
      uploadRx: "पर्चा अपलोड",
      uploadRxShort: "Rx",
      rxAttached: "पर्चा जुड़ा",
      rxShortCount: "Rx",
      requestMedicine: "दवा मांगें",
      cart: "कार्ट",
      backToStore: "स्टोर पर वापस",
      storeShort: "स्टोर",
    },
    hero: {
      badge: "सिलीगुड़ी की ऑनलाइन फार्मेसी",
      titlePrefix: "दवाई जल्दी मंगाएं",
      titleHighlight: "सिलीगुड़ी में 12 घंटे के भीतर",
      subtitle: "दवाई खोजें या डॉक्टर का पर्चा अपलोड करें।",
      searchPlaceholder: "दवाई खोजें (जैसे Dolo 650, Pan 40)...",
      clearSearchAria: "खोज साफ़ करें",
      uploadPrescription: "डॉक्टर का पर्चा अपलोड करें",
      addUnlistedMedicine: "दवाई नहीं मिल रही? यहाँ नाम लिखें",
      instantMatchesFor: "तुरंत मिलने वाली दवाइयाँ:",
      viewInCatalog: "नीचे लिस्ट में देखें ↓",
      clear: "हटाएं",
      notListedTitle: "लिस्ट में नहीं है? फिर भी हम पहुंचाएंगे",
      notListedDesc: "दवाई का नाम लिखें, हम मंगा देंगे।",
      requestCustomShort: "मांगें",
      moreMatchingBelow: "और दवाइयाँ नीचे कैटलॉग में देखें ↓",
      step1Title: "दवाई या पर्चा चुनें",
      step1Desc: "खोजें या फोटो अपलोड करें",
      step2Title: "अपना पता डालें",
      step2Desc: "सिलीगुड़ी पिनकोड और GPS",
      step3Title: "COD / UPI से पाएं",
      step3Desc: "12 घंटे में डिलीवरी",
      coverageOverline: "सिलीगुड़ी स्थानीय सेवा",
      slaCheckerTitle: "डिलीवरी क्षेत्र और समय जांचें",
      deliveryAddressLabel: "डिलीवरी पता / क्षेत्र चुनें",
      detectingLocation: "लोकेशन पता कर रहे हैं...",
      useCurrentLocation: "मेरी लोकेशन चुनें",
      detectedLocationOverline: "आपकी वर्तमान लोकेशन",
      switchBackGps: "GPS लोकेशन पर वापस जाएं",
      serviceableHeadline: "सेवा उपलब्ध: 12 घंटे के भीतर डिलीवरी",
      deliveringDirectlyTo: "सीधे आपकी लोकेशन पर डिलीवरी:",
      deliveringTo: "डिलीवरी क्षेत्र:",
      selectLocation: "पता दर्ज करें",
      enterAddressPlaceholder: "अपना क्षेत्र, गली या मकान नंबर लिखें",
      pincodePlaceholder: "पिनकोड",
      saveLocation: "सेव करें",
      countdownNote:
        "ऑर्डर कन्फर्म होने और पर्चा (यदि आवश्यक हो) फार्मासिस्ट द्वारा जांचे जाने के बाद 12 घंटे का समय शुरू होता है।",
      slaTimeValue: "12 घंटे",
      slaLabel: "निश्चित समय",
      genuineValue: "100%",
      genuineLabel: "असली दवाइयाँ",
      freeOrderLabel: "₹499+ पर मुफ्त",
      youCanAlsoOrderVia: "आप इस तरह भी ऑर्डर कर सकते हैं",
      whatsappOrder: "WhatsApp",
      callOrder: "कॉल करें",
    },
    catalog: {
      categories: {
        All: "सभी",
        "Fever & Pain": "बुखार और दर्द",
        "Cold & Cough": "सर्दी और खांसी",
        "Gastric & Digestion": "गैस और पाचन",
        "Diabetes Care": "मधुमेह (शुगर)",
        "Heart & BP": "हृदय और बीपी",
        "Vitamins & Wellness": "विटामिन और सेहत",
        "Antibiotics (Rx)": "एंटीबायोटिक्स (Rx)",
        "Skin & First Aid": "त्वचा और फर्स्ट एड",
        "Baby & Mother Care": "माँ और शिशु देखभाल",
      },
      hideRxOnly: "केवल Rx वाली दवाइयाँ छिपाएं",
      allAvailableMedicines: "उपलब्ध सभी दवाइयाँ",
      resetFilters: "फ़िल्टर हटाएं",
      emptyTitle: "यह दवाई चाहिए? हम 12 घंटे में डिलीवर कर देंगे!",
      emptyDesc:
        "इसे कस्टम रिक्वेस्ट के रूप में जोड़ें, हमारे सिलीगुड़ी फार्मासिस्ट कन्फर्म करके आपके घर भेज देंगे।",
      addCustomToOrder: "ऑर्डर में कस्टम दवाई जोड़ें",
      add: "जोड़ें",
      off: "छूट",
      popular: "लोकप्रिय",
      rxRequired: "Rx आवश्यक",
      bannerOverline: "सिलीगुड़ी में हर दवाई उपलब्ध",
      bannerTitle: "कोई खास टैबलेट, सिरप या डॉक्टर की लिखी दवाई नहीं मिल रही?",
      bannerDesc:
        "दवाई का नाम लिखें या डॉक्टर का पर्चा अपलोड करें। सिलीगुड़ी में 12 घंटे के भीतर Cash on Delivery या UPI QR के साथ डिलीवरी पाएं।",
      requestCustomBtn: "कस्टम दवाई का ऑर्डर दें",
      viewCartAndOrder: "कार्ट देखें और ऑर्डर करें",
      item: "आइटम",
      items: "आइटम",
    },
    footer: {
      desc: "सिलीगुड़ी, पश्चिम बंगाल की लाइसेंस प्राप्त ऑनलाइन फार्मेसी। रजिस्टर्ड फार्मासिस्ट द्वारा जांची गई असली दवाइयाँ और 12 घंटे में पक्की डिलीवरी।",
      licensedDispensing: "लाइसेंस प्राप्त फार्मेसी",
      deliveryWithin12Hours: "12 घंटे में डिलीवरी",
      codAndUpi: "COD और UPI QR भुगतान",
      rightsReserved: "MED GHAR (medghar.in). सर्वाधिकार सुरक्षित।",
      deliveryPolicy: "12-घंटे डिलीवरी नीति",
      terms: "नियम और शर्तें",
      privacy: "गोपनीयता नीति",
      trackOrder: "ऑर्डर ट्रैक करें",
      admin: "एडमिन",
      founderLabel: "संस्थापक (Founder):",
      emailLabel: "ईमेल:",
    },
    productModal: {
      genericComposition: "जेनेरिक कंपोज़िशन:",
      mrp: "MRP",
      save: "बचत",
      packaging: "पैकिंग:",
      inStock: "स्टॉक में उपलब्ध",
      outOfStock: "स्टॉक समाप्त",
      delivered12Hours: "12 घंटे में डिलीवरी",
      rxLawTitle: "कानूनी रूप से डॉक्टर का पर्चा अनिवार्य",
      rxLawBody:
        "यह एक शेड्यूल प्रिस्क्रिप्शन दवाई है। डिस्पैच से पहले डॉक्टर का मान्य पर्चा अपलोड करना या दिखाना अनिवार्य है। हमारे सिलीगुड़ी फार्मासिस्ट ऑर्डर से पहले इसकी जांच करेंगे।",
      overviewTitle: "दवाई की जानकारी एवं उपयोग",
      manufacturerBrand: "कंपनी / ब्रांड",
      dosageForm: "दवाई का रूप",
      genuineStock: "सिलीगुड़ी का असली स्टॉक",
      close: "बंद करें",
      addToCart: "कार्ट में जोड़ें",
      addAnother: "एक और जोड़ें",
    },
    cartDrawer: {
      medicineCart: "मेडिसिन कार्ट",
      checkoutTitle: "सिलीगुड़ी 12-घंटे चेकआउट",
      orderPlacedTitle: "ऑर्डर सफलतापूर्वक हो गया",
      freeAbove: "₹499 से ऊपर मुफ्त",
      emptyTitle: "आपका कार्ट खाली है",
      emptyDesc: "कैटलॉग से दवाइयाँ खोजें, डॉक्टर का पर्चा अपलोड करें, या कोई भी दवाई मांगें।",
      uploadRxBtn: "डॉक्टर का पर्चा अपलोड करें",
      requestUnlistedBtn: "अन्य दवाई मांगें",
      unlockedFreeDelivery: "आपको 12 घंटे में मुफ्त डिलीवरी मिल गई है!",
      addMoreForFree: "मुफ्त डिलीवरी के लिए",
      moreForFreeEnd: "और जोड़ें (सामान्य शुल्क ₹40)।",
      unlistedCustomHeader: "मांगी गई अन्य दवाइयाँ",
      qty: "मात्रा",
      rxFilesHeader: "अपलोड किए गए पर्चे",
      slaNote: "ऑर्डर कन्फर्म होने और पर्चा जांच के बाद 12 घंटे का टाइमर शुरू होगा।",
      rxWarningCheckout:
        "आपके कार्ट में Rx (पर्चे वाली) दवाइयाँ हैं। डिलीवरी से पहले हमारे सिलीगुड़ी फार्मासिस्ट पर्चा जांचेंगे।",
      customerNameLabel: "ग्राहक का नाम *",
      customerNamePlaceholder: "जैसे: राहुल शर्मा",
      phoneLabel: "मोबाइल / WhatsApp (10 अंक) *",
      phonePlaceholder: "जैसे: 9832012345",
      emailLabel: "ईमेल (वैकल्पिक, रसीद के लिए)",
      gpsTitle: "GPS लोकेशन पिन (सुझाया गया)",
      gpsDesc: "राइडर को आपका सटीक घर ढूंढने में मदद करता है।",
      pinGps: "GPS पिन करें",
      detecting: "पता लगा रहे हैं...",
      map: "नक्शा",
      areaLabel: "सिलीगुड़ी क्षेत्र / वार्ड *",
      pincodeLabel: "पिनकोड *",
      addressLabel: "पूरा घर / फ्लैट / गली का पता *",
      addressPlaceholder: "मकान नं., बिल्डिंग, गली / वार्ड...",
      landmarkLabel: "पास की पहचान (वैकल्पिक)",
      landmarkPlaceholder: "जैसे: सिटी सेंटर के पास",
      instructionsLabel: "डिलीवरी निर्देश (वैकल्पिक)",
      instructionsPlaceholder: "जैसे: आने से पहले कॉल करें",
      paymentHeading: "भुगतान का तरीका चुनें (2 विकल्प)",
      codTitle: "1. कैश ऑन डिलीवरी (COD)",
      codDesc: "दवाई घर पहुंचने पर नकद भुगतान करें।",
      upiTitle: "2. UPI QR कोड",
      upiDesc: "GPay, PhonePe, Paytm, BHIM से स्कैन करें।",
      exactPayable: "कुल देय राशि:",
      pendingVerification: "सत्यापन बाकी",
      scanAnyUpi: "किसी भी UPI ऐप से स्कैन करें",
      generatingQr: "QR बन रहा है...",
      merchantUpiId: "व्यापारी UPI ID:",
      copyUpiId: "UPI ID कॉपी करें",
      copied: "कॉपी हो गया!",
      directPayTitle: "मोबाइल UPI ऐप से सीधे भुगतान करें:",
      payWithPhonePe: "PhonePe से भुगतान",
      otherUpiApps: "⚡ अन्य UPI ऐप्स",
      tapToPayNote: "सीधे भुगतान करने के लिए ऊपर टैप करें या QR कोड स्कैन करें।",
      dynamicUpiPayment: "डायनेमिक UPI भुगतान",
      saveQrCode: "QR कोड सेव करें",
      directPayOnMobile: "मोबाइल से सीधे भुगतान:",
      prefilledNote: "तय राशि के साथ PhonePe / GPay खोलने के लिए ऊपर क्लिक करें।",
      verificationPolicyTitle: "सत्यापन नियम:",
      verificationPolicyBody:
        "UPI ऐप में भुगतान के बाद नीचे 12 अंकों का UTR नंबर दर्ज करें ताकि एडमिन सत्यापित कर सकें।",
      submitUtrLabel: "12-अंकों का UPI UTR / रेफरेंस नंबर डालें",
      submitUtrBtn: "UTR भेजें",
      submitting: "भेज रहे हैं...",
      utrSuccessMsg: "UTR सफलतापूर्वक सबमिट हुआ! एडमिन जल्द जांच करेंगे।",
      codReadyNote: "डिलीवरी के समय सही नकद राशि तैयार रखें।",
      orderDetails: "ऑर्डर विवरण",
      unlistedTag: "(अन्य दवाई)",
      quoteTbd: "कीमत बाद में",
      totalAmount: "कुल राशि",
      subtotal: "उप-योग",
      confirmedByPharmacist: "फार्मासिस्ट द्वारा तय",
      deliveryFeeLabel: "सिलीगुड़ी डिलीवरी शुल्क (12 घंटे में)",
      free: "मुफ्त",
      totalPayable: "कुल देय",
      tbd: "जल्द तय होगा",
      proceedCheckout: "12-घंटे चेकआउट पर आगे बढ़ें",
      back: "पीछे",
      placingOrder: "ऑर्डर हो रहा है...",
      placeOrder: "ऑर्डर कन्फर्म करें",
      continueBrowsing: "और दवाइयाँ देखें",
      orderHeadingPrefix: "ऑर्डर #",
      paymentCodPrefix: "भुगतान: कैश ऑन डिलीवरी",
      payViaMobileLabel: "PhonePe / GPay मोबाइल नंबर:",
      copyMobileNo: "नंबर कॉपी करें",
      copiedMobile: "नंबर कॉपी हो गया!",
      paySafeTitle: "बिना किसी रुकावट के भुगतान कैसे करें:",
      paySafeBody: "सीधे ब्राउज़र लिंक UPI ऐप्स द्वारा ब्लॉक कर दिए जाते हैं। अपने PhonePe, GPay या Paytm में ऊपर दिए गए मोबाइल नंबर, UPI ID या QR कोड से आसानी से भुगतान करें।",
    },
    customModal: {
      title: "अन्य दवाई का अनुरोध करें",
      subtitle: "सिलीगुड़ी में 12 घंटे के भीतर डिलीवरी",
      nameLabel: "दवाई का नाम, पावर और प्रकार (English में लिखें) *",
      quantityLabel: "मात्रा",
      noteLabel: "पैकिंग / अन्य नोट (वैकल्पिक)",
      notePlaceholder: "जैसे: 10 गोलियों की 1 स्ट्रिप / 100ml सिरप",
      infoBanner:
        "हमारे सिलीगुड़ी फार्मासिस्ट तुरंत उपलब्धता जांच कर कीमत बताएंगे। घर पर Cash on Delivery या UPI QR से भुगतान करें।",
      cancel: "रद्द करें",
      addedToOrder: "ऑर्डर में जोड़ा गया",
      addToOrder: "ऑर्डर में जोड़ें",
    },
    rxModal: {
      title: "डॉक्टर का पर्चा (Rx) अपलोड करें",
      subtitle: "जांच के बाद सिलीगुड़ी में 12 घंटे के भीतर डिलीवरी",
      notesLabel: "डॉक्टर के निर्देश या खुराक की जानकारी (वैकल्पिक)",
      notesPlaceholder: "जैसे: कृपया 10 दिनों की दवा दें / पैक करने से पहले कॉल करें...",
      policyTitle: "फार्मासिस्ट जांच और 12-घंटे डिलीवरी नियम:",
      policyBullet1: "दवा देने से पहले हमारे सिलीगुड़ी रजिस्टर्ड फार्मासिस्ट आपके पर्चे की जांच करते हैं।",
      policyBullet2: "ऑर्डर कन्फर्म होने और पर्चा स्वीकृत होने के तुरंत बाद 12 घंटे की डिलीवरी का समय शुरू होता है।",
      policyBullet3: "घर पर Cash on Delivery या UPI Dynamic QR से भुगतान करें।",
      saveKeepBrowsing: "सेव करें और आगे देखें",
      cancel: "रद्द करें",
      proceedToOrder: "ऑर्डर के लिए आगे बढ़ें",
      attachMore: "और पर्चा पेज जोड़ें",
      attachRequired: "डॉक्टर का पर्चा जोड़ें (शेड्यूल दवाओं के लिए अनिवार्य)",
      uploadPhotoOrPdf: "डॉक्टर का पर्चा अपलोड करें (फोटो या PDF)",
      uploaderHint: "JPG, PNG, WebP या PDF। डिस्पैच से पहले सिलीगुड़ी फार्मासिस्ट द्वारा जांचा जाएगा।",
      camera: "कैमरा",
      processing: "प्रोसेसिंग...",
      chooseFile: "फाइल / फोटो चुनें",
      pdfDoc: "PDF दस्तावेज़",
      rxPhoto: "पर्चा फोटो",
    },
    trackOrder: {
      badge: "12 घंटे में डिलीवरी • सिलीगुड़ी ट्रैकिंग",
      title: "अपना दवा ऑर्डर ट्रैक करें",
      subtitle: "लाइव स्टेटस और डिलीवरी समय देखने के लिए अपना ऑर्डर आईडी (Order ID) दर्ज करें।",
      placeholder: "जैसे: MED-82910",
      trackBtn: "ऑर्डर ट्रैक करें",
      orderHash: "ऑर्डर #",
      placedOn: "ऑर्डर समय:",
      totalPayable: "कुल देय",
      slaTitle: "12-घंटे सिलीगुड़ी डिलीवरी गारंटी",
      confirmedOn: "ऑर्डर कन्फर्म समय:",
      promisedDeliveryBefore: "डिलीवरी का वादा इससे पहले:",
      overdueMsg: "थोड़ी देरी — प्राथमिकता डिलीवरी सक्रिय",
      timeRemaining: "बाकी",
      pendingReviewMsg: "ऑर्डर कन्फर्म और पर्चा जांच के तुरंत बाद 12-घंटे का टाइमर शुरू होगा।",
      deliveryAddress: "डिलीवरी पता",
      orderedMedicines: "ऑर्डर की गई दवाइयाँ",
      steps: {
        placed: { label: "ऑर्डर प्राप्त हुआ", desc: "ऑर्डर विवरण मिल गया" },
        review: { label: "पर्चा जांच", desc: "फार्मासिस्ट सत्यापन" },
        confirmed: { label: "ऑर्डर कन्फर्म", desc: "12-घंटे डिलीवरी टाइमर चालू" },
        preparing: { label: "दवा तैयार हो रही है", desc: "पैकिंग और गुणवत्ता जांच" },
        packed: { label: "ऑर्डर पैक हो गया", desc: "सीलबंद सुरक्षित पैक" },
        outForDelivery: { label: "डिलीवरी के लिए निकला", desc: "आपके सिलीगुड़ी पते की ओर" },
        delivered: { label: "डिलीवर हो गया", desc: "सफलतापूर्वक प्राप्त हुआ" },
      },
    },
  },

  bn: {
    meta: {
      englishMedsNote: "ওষুধের নাম ও বিবরণ সবসময় English-এ থাকবে",
      selectLanguage: "ভাষা নির্বাচন করুন",
    },
    nav: {
      deliveryPromise: "১২ ঘণ্টার মধ্যে ডেলিভারি",
      acrossSiliguri: "সমগ্র শিলিগুড়িতে",
      freeDeliveryAbove: "₹৪৯৯-এর বেশি অর্ডারে ফ্রি ডেলিভারি",
      trackMyOrder: "অর্ডার ট্র্যাক করুন",
      whatsappEmailUpdates: "WhatsApp ও ইমেল আপডেট",
      siliguriArea: "শিলিগুড়ি এলাকা:",
      change: "পরিবর্তন",
      hoursBadge: "১২ ঘণ্টা",
      trackOrder: "অর্ডার ট্র্যাক",
      uploadRx: "প্রেসক্রিপশন দিন",
      uploadRxShort: "Rx",
      rxAttached: "প্রেসক্রিপশন যুক্ত",
      rxShortCount: "Rx",
      requestMedicine: "ওষুধ অনুরোধ",
      cart: "কার্ট",
      backToStore: "স্টোরে ফিরুন",
      storeShort: "স্টোর",
    },
    hero: {
      badge: "শিলিগুড়ির অনলাইন ফার্মেসি",
      titlePrefix: "দ্রুত ওষুধ পান",
      titleHighlight: "শিলিগুড়িতে ১২ ঘণ্টায় ডেলিভারি",
      subtitle: "ওষুধ খুঁজুন বা প্রেসক্রিপশনের ছবি আপলোড করুন।",
      searchPlaceholder: "ওষুধ খুঁজুন (যেমন Dolo 650, Pan 40)...",
      clearSearchAria: "সার্চ মুছুন",
      uploadPrescription: "প্রেসক্রিপশন আপলোড করুন",
      addUnlistedMedicine: "ওষুধ খুঁজে পাচ্ছেন না? এখানে নাম লিখুন",
      instantMatchesFor: "তাৎক্ষণিক ফলাফল:",
      viewInCatalog: "নিচে ক্যাটালগে দেখুন ↓",
      clear: "মুছুন",
      notListedTitle: "তালিকায় নেই? তবুও আমরা পৌঁছে দেব!",
      notListedDesc: "ওষুধের নাম লিখে অনুরোধ যোগ করুন।",
      requestCustomShort: "অনুরোধ",
      moreMatchingBelow: "আরও মিল থাকা ওষুধ নিচে দেখুন ↓",
      step1Title: "ওষুধ বা প্রেসক্রিপশন",
      step1Desc: "খুঁজুন বা ছবি আপলোড করুন",
      step2Title: "ঠিকানা দিন",
      step2Desc: "শিলিগুড়ি পিনকোড ও GPS",
      step3Title: "COD / UPI পেমেন্ট",
      step3Desc: "১২ ঘণ্টার মধ্যে ডেলিভারি",
      coverageOverline: "শিলিগুড়ি স্থানীয় পরিষেবা",
      slaCheckerTitle: "ডেলিভারি এলাকা ও সময় যাচাই",
      deliveryAddressLabel: "ডেলিভারি ঠিকানা / এলাকা",
      detectingLocation: "বর্তমান লোকেশন খুঁজছি...",
      useCurrentLocation: "বর্তমান লোকেশন ব্যবহার করুন",
      detectedLocationOverline: "শনাক্তকৃত লোকেশন",
      switchBackGps: "GPS লোকেশনে ফিরে যান",
      serviceableHeadline: "পরিষেবা উপলব্ধ: ১২ ঘণ্টার মধ্যে ডেলিভারি",
      deliveringDirectlyTo: "সরাসরি আপনার লোকেশনে পৌঁছে যাবে:",
      deliveringTo: "ডেলিভারি এলাকা:",
      selectLocation: "ঠিকানা লিখুন",
      enterAddressPlaceholder: "এলাকা, রাস্তা বা বাড়ির নম্বর লিখুন",
      pincodePlaceholder: "পিনকোড",
      saveLocation: "সেভ করুন",
      countdownNote:
        "অর্ডার কনফার্ম হওয়ার এবং ফার্মাসিস্ট প্রেসক্রিপশন (যদি প্রয়োজন হয়) যাচাই করার পরেই ১২ ঘণ্টার সময় শুরু হয়।",
      slaTimeValue: "১২ ঘণ্টা",
      slaLabel: "নির্দিষ্ট সময়",
      genuineValue: "১০০%",
      genuineLabel: "আসল ওষুধ",
      freeOrderLabel: "₹৪৯৯+ ফ্রি ডেলিভারি",
      youCanAlsoOrderVia: "আপনি এভাবেও অর্ডার করতে পারেন",
      whatsappOrder: "WhatsApp",
      callOrder: "কল করুন",
    },
    catalog: {
      categories: {
        All: "সব",
        "Fever & Pain": "জ্বর ও ব্যথা",
        "Cold & Cough": "সর্দি ও কাশি",
        "Gastric & Digestion": "গ্যাস ও হজম",
        "Diabetes Care": "ডায়াবেটিস কেয়ার",
        "Heart & BP": "হার্ট ও বিপি",
        "Vitamins & Wellness": "ভিটামিন ও স্বাস্থ্য",
        "Antibiotics (Rx)": "অ্যান্টিবায়োটিক (Rx)",
        "Skin & First Aid": "ত্বক ও প্রাথমিক চিকিৎসা",
        "Baby & Mother Care": "মা ও শিশুর যত্ন",
      },
      hideRxOnly: "শুধুমাত্র Rx ওষুধ লুকান",
      allAvailableMedicines: "সব উপলব্ধ ওষুধ",
      resetFilters: "ফিল্টার রিসেট করুন",
      emptyTitle: "এই ওষুধটি প্রয়োজন? আমরা ১২ ঘণ্টার মধ্যে পৌঁছে দেব!",
      emptyDesc:
        "কাস্টম ওষুধ হিসেবে অনুরোধ যোগ করুন, আমাদের শিলিগুড়ি ফার্মাসিস্ট যাচাই করে পাঠিয়ে দেবেন।",
      addCustomToOrder: "অর্ডারে কাস্টম ওষুধ যোগ করুন",
      add: "যোগ করুন",
      off: "ছাড়",
      popular: "জনপ্রিয়",
      rxRequired: "Rx প্রয়োজন",
      bannerOverline: "শিলিগুড়িতে সব ওষুধ উপলব্ধ",
      bannerTitle: "নির্দিষ্ট ট্যাবলেট, সিরাপ বা প্রেসক্রিপশনের ওষুধ পাচ্ছেন না?",
      bannerDesc:
        "ওষুধের নাম লিখুন অথবা ডাক্তারের প্রেসক্রিপশন আপলোড করুন। শিলিগুড়িতে ১২ ঘণ্টার মধ্যে Cash on Delivery বা Dynamic UPI QR সহ ডেলিভারি পান।",
      requestCustomBtn: "কাস্টম ওষুধ অনুরোধ করুন",
      viewCartAndOrder: "কার্ট দেখুন ও অর্ডার করুন",
      item: "আইটেম",
      items: "আইটেম",
    },
    footer: {
      desc: "শিলিগুড়ি, পশ্চিমবঙ্গের লাইসেন্সপ্রাপ্ত অনলাইন ফার্মেসি। রেজিস্টার্ড ফার্মাসিস্ট দ্বারা পরীক্ষিত আসল ওষুধ এবং ১২ ঘণ্টার মধ্যে নিশ্চিত ডেলিভারি।",
      licensedDispensing: "লাইসেন্সপ্রাপ্ত ফার্মেসি",
      deliveryWithin12Hours: "১২ ঘণ্টার মধ্যে ডেলিভারি",
      codAndUpi: "COD ও Dynamic UPI QR",
      rightsReserved: "MED GHAR (medghar.in). সর্বস্বত্ব সংরক্ষিত।",
      deliveryPolicy: "১২-ঘণ্টা ডেলিভারি নীতি",
      terms: "শর্তাবলী",
      privacy: "গোপনীয়তা নীতি",
      trackOrder: "অর্ডার ট্র্যাক করুন",
      admin: "অ্যাডমিন",
      founderLabel: "প্রতিষ্ঠাতা (Founder):",
      emailLabel: "ইমেল:",
    },
    productModal: {
      genericComposition: "জেনেরিক উপাদান:",
      mrp: "MRP",
      save: "সাশ্রয়",
      packaging: "প্যাকেজিং:",
      inStock: "স্টকে আছে",
      outOfStock: "স্টক নেই",
      delivered12Hours: "১২ ঘণ্টার মধ্যে ডেলিভারি",
      rxLawTitle: "আইন অনুযায়ী ডাক্তারের প্রেসক্রিপশন আবশ্যক",
      rxLawBody:
        "এটি একটি শিডিউল প্রেসক্রিপশন ওষুধ। ডিসপ্যাচের আগে বৈধ ডাক্তারের প্রেসক্রিপশন আপলোড বা দেখাতে হবে। অর্ডার কনফার্ম করার আগে আমাদের শিলিগুড়ি ফার্মাসিস্ট এটি যাচাই করবেন।",
      overviewTitle: "ওষুধের বিবরণ ও ব্যবহার",
      manufacturerBrand: "প্রস্তুতকারক / ব্র্যান্ড",
      dosageForm: "ওষুধের ধরন",
      genuineStock: "শিলিগুড়ির আসল স্টক",
      close: "বন্ধ করুন",
      addToCart: "কার্টে যোগ করুন",
      addAnother: "আরও একটি যোগ করুন",
    },
    cartDrawer: {
      medicineCart: "মেডিসিন কার্ট",
      checkoutTitle: "শিলিগুড়ি ১২-ঘণ্টা চেকআউট",
      orderPlacedTitle: "অর্ডার সফলভাবে সম্পন্ন হয়েছে",
      freeAbove: "₹৪৯৯-এর উপরে ফ্রি",
      emptyTitle: "আপনার কার্ট খালি",
      emptyDesc: "ক্যাটালগ থেকে ওষুধ খুঁজুন, প্রেসক্রিপশন আপলোড করুন, অথবা অন্য ওষুধ অনুরোধ করুন।",
      uploadRxBtn: "প্রেসক্রিপশন আপলোড করুন",
      requestUnlistedBtn: "তালিকাবহির্ভূত ওষুধ অনুরোধ",
      unlockedFreeDelivery: "আপনি ১২ ঘণ্টার মধ্যে ফ্রি ডেলিভারি পেয়েছেন!",
      addMoreForFree: "ফ্রি ডেলিভারির জন্য আরও",
      moreForFreeEnd: "যোগ করুন (সাধারণ ফি ₹৪০)।",
      unlistedCustomHeader: "অনুরোধকৃত কাস্টম ওষুধ",
      qty: "পরিমাণ",
      rxFilesHeader: "যুক্ত প্রেসক্রিপশন ফাইল",
      slaNote: "অর্ডার কনফার্ম এবং প্রেসক্রিপশন যাচাইয়ের পর ১২ ঘণ্টার টাইমার শুরু হবে।",
      rxWarningCheckout:
        "আপনার কার্টে Rx (প্রেসক্রিপশন) ওষুধ রয়েছে। পাঠানোর আগে আমাদের শিলিগুড়ি ফার্মাসিস্ট যাচাই করবেন।",
      customerNameLabel: "গ্রাহকের নাম *",
      customerNamePlaceholder: "যেমন: রাহুল শর্মা",
      phoneLabel: "মোবাইল / WhatsApp (১০ সংখ্যা) *",
      phonePlaceholder: "যেমন: 9832012345",
      emailLabel: "ইমেল (ঐচ্ছিক, রসিদের জন্য)",
      gpsTitle: "GPS লোকেশন পিন (প্রস্তাবিত)",
      gpsDesc: "ডেলিভারি রাইডারকে সঠিক ঠিকানা খুঁজে পেতে সাহায্য করে।",
      pinGps: "GPS পিন করুন",
      detecting: "খুঁজছি...",
      map: "মানচিত্র",
      areaLabel: "শিলিগুড়ি এলাকা / ওয়ার্ড *",
      pincodeLabel: "পিনকোড *",
      addressLabel: "সম্পূর্ণ বাড়ি / ফ্ল্যাট / রাস্তার ঠিকানা *",
      addressPlaceholder: "বাড়ি/ফ্ল্যাট নং, ভবন, রাস্তা / ওয়ার্ড...",
      landmarkLabel: "কাছাকাছি পরিচিত স্থান (ঐচ্ছিক)",
      landmarkPlaceholder: "যেমন: সিটি সেন্টারের কাছে",
      instructionsLabel: "ডেলিভারি নির্দেশনা (ঐচ্ছিক)",
      instructionsPlaceholder: "যেমন: আসার আগে কল করবেন",
      paymentHeading: "পেমেন্ট পদ্ধতি নির্বাচন করুন (২টি বিকল্প)",
      codTitle: "১. ক্যাশ অন ডেলিভারি (COD)",
      codDesc: "ডেলিভারির সময় নগদ টাকা দিন।",
      upiTitle: "২. UPI QR কোড",
      upiDesc: "GPay, PhonePe, Paytm, BHIM দিয়ে স্ক্যান করুন।",
      exactPayable: "মোট প্রদেয়:",
      pendingVerification: "যাচাই বাকি",
      scanAnyUpi: "যেকোনো UPI অ্যাপ দিয়ে স্ক্যান করুন",
      generatingQr: "QR তৈরি হচ্ছে...",
      merchantUpiId: "মার্চেন্ট UPI ID:",
      copyUpiId: "UPI ID কপি করুন",
      copied: "কপি হয়েছে!",
      directPayTitle: "মোবাইল UPI অ্যাপে সরাসরি পেমেন্ট করুন:",
      payWithPhonePe: "PhonePe-তে পেমেন্ট",
      otherUpiApps: "⚡ অন্যান্য UPI অ্যাপ",
      tapToPayNote: "সরাসরি পেমেন্ট করতে ট্যাপ করুন অথবা QR কোড স্ক্যান করুন।",
      dynamicUpiPayment: "ডাইনামিক UPI পেমেন্ট",
      saveQrCode: "QR কোড সেভ করুন",
      directPayOnMobile: "মোবাইলে সরাসরি পেমেন্ট:",
      prefilledNote: "নির্ধারিত টাকা সহ PhonePe / GPay খুলতে উপরে ক্লিক করুন।",
      verificationPolicyTitle: "যাচাই নীতি:",
      verificationPolicyBody:
        "UPI অ্যাপে পেমেন্ট সম্পন্ন করার পর নিচে ১২ সংখ্যার UTR নম্বর জমা দিন।",
      submitUtrLabel: "১২ সংখ্যার UPI UTR / রেফারেন্স নম্বর দিন",
      submitUtrBtn: "UTR জমা দিন",
      submitting: "জমা হচ্ছে...",
      utrSuccessMsg: "UTR সফলভাবে জমা হয়েছে! অ্যাডমিন যাচাই করবেন।",
      codReadyNote: "ডেলিভারির সময় সঠিক নগদ টাকা প্রস্তুত রাখুন।",
      orderDetails: "অর্ডারের বিবরণ",
      unlistedTag: "(অন্যান্য)",
      quoteTbd: "মূল্য পরে জানানো হবে",
      totalAmount: "মোট মূল্য",
      subtotal: "উপ-মোট",
      confirmedByPharmacist: "ফার্মাসিস্ট দ্বারা নির্ধারিত",
      deliveryFeeLabel: "শিলিগুড়ি ডেলিভারি ফি (১২ ঘণ্টায়)",
      free: "ফ্রি",
      totalPayable: "মোট প্রদেয়",
      tbd: "নির্ধারিত হবে",
      proceedCheckout: "১২-ঘণ্টা চেকআউটে যান",
      back: "পিছনে",
      placingOrder: "অর্ডার হচ্ছে...",
      placeOrder: "অর্ডার নিশ্চিত করুন",
      continueBrowsing: "আরও ওষুধ দেখুন",
      orderHeadingPrefix: "অর্ডার #",
      paymentCodPrefix: "পেমেন্ট: ক্যাশ অন ডেলিভারি",
      payViaMobileLabel: "PhonePe / GPay মোবাইল নম্বর:",
      copyMobileNo: "নম্বর কপি করুন",
      copiedMobile: "নম্বর কপি হয়েছে!",
      paySafeTitle: "নিরাপদে পেমেন্ট করার নিয়ম (কোনো এরর ছাড়াই):",
      paySafeBody: "নিরাপত্তার কারণে ব্রাউজার লিঙ্ক UPI অ্যাপ ব্লক করে। তাই আপনার PhonePe, GPay বা Paytm খুলে উপরের মোবাইল নম্বর, UPI ID বা QR কোড স্ক্যান করে পেমেন্ট করুন।",
    },
    customModal: {
      title: "তালিকাবহির্ভূত ওষুধ অনুরোধ করুন",
      subtitle: "শিলিগুড়িতে ১২ ঘণ্টার মধ্যে ডেলিভারি",
      nameLabel: "ওষুধের নাম, পাওয়ার ও ধরন (English-এ লিখুন) *",
      quantityLabel: "পরিমাণ",
      noteLabel: "প্যাকেজিং / নোট (ঐচ্ছিক)",
      notePlaceholder: "যেমন: ১০টি ট্যাবলেটের ১ পাতা / ১০০ml সিরাপ",
      infoBanner:
        "আমাদের শিলিগুড়ি ফার্মাসিস্ট দ্রুত প্রাপ্যতা যাচাই করে মূল্য জানাবেন। দরজায় Cash on Delivery বা UPI QR-এ পেমেন্ট করুন।",
      cancel: "বাতিল",
      addedToOrder: "অর্ডারে যুক্ত হয়েছে",
      addToOrder: "অর্ডারে যোগ করুন",
    },
    rxModal: {
      title: "ডাক্তারের প্রেসক্রিপশন (Rx) আপলোড করুন",
      subtitle: "অনুমোদনের পর শিলিগুড়িতে ১২ ঘণ্টার মধ্যে ডেলিভারি",
      notesLabel: "ডাক্তারের নির্দেশনা বা ডোজ নোট (ঐচ্ছিক)",
      notesPlaceholder: "যেমন: ১০ দিনের ওষুধ দেবেন / প্যাক করার আগে কল করবেন...",
      policyTitle: "ফার্মাসিস্ট যাচাই ও ১২-ঘণ্টা SLA নীতি:",
      policyBullet1: "ওষুধ পাঠানোর আগে আমাদের শিলিগুড়ি রেজিস্টার্ড ফার্মাসিস্ট প্রেসক্রিপশন যাচাই করেন।",
      policyBullet2: "অর্ডার নিশ্চিত ও প্রেসক্রিপশন অনুমোদনের সাথে সাথেই ১২ ঘণ্টার ডেলিভারি সময় শুরু হয়।",
      policyBullet3: "দরজায় Cash on Delivery বা UPI Dynamic QR-এ পেমেন্ট করুন।",
      saveKeepBrowsing: "সেভ করুন ও দেখুন",
      cancel: "বাতিল",
      proceedToOrder: "অর্ডারে এগিয়ে যান",
      attachMore: "আরও প্রেসক্রিপশন পৃষ্ঠা যোগ করুন",
      attachRequired: "ডাক্তারের প্রেসক্রিপশন দিন (শিডিউল ওষুধের জন্য আবশ্যক)",
      uploadPhotoOrPdf: "ডাক্তারের প্রেসক্রিপশন আপলোড করুন (ফটো বা PDF)",
      uploaderHint: "JPG, PNG, WebP বা PDF। পাঠানোর আগে শিলিগুড়ি ফার্মাসিস্ট যাচাই করবেন।",
      camera: "ক্যামেরা",
      processing: "প্রসেসিং...",
      chooseFile: "ফাইল / ফটো বাছুন",
      pdfDoc: "PDF নথি",
      rxPhoto: "প্রেসক্রিপশন ছবি",
    },
    trackOrder: {
      badge: "১২ ঘণ্টার মধ্যে ডেলিভারি • শিলিগুড়ি ট্র্যাকিং",
      title: "আপনার ওষুধ ডেলিভারি ট্র্যাক করুন",
      subtitle: "লাইভ স্ট্যাটাস এবং ডেলিভারি কাউন্টডাউন দেখতে আপনার Order ID দিন।",
      placeholder: "যেমন: MED-82910",
      trackBtn: "অর্ডার ট্র্যাক করুন",
      orderHash: "অর্ডার #",
      placedOn: "অর্ডারের সময়:",
      totalPayable: "মোট প্রদেয়",
      slaTitle: "১২-ঘণ্টা শিলিগুড়ি ডেলিভারি প্রতিশ্রুতি",
      confirmedOn: "অর্ডার নিশ্চিত হয়েছে:",
      promisedDeliveryBefore: "সম্ভাব্য ডেলিভারি সময়সীমা:",
      overdueMsg: "সামান্য বিলম্ব — অগ্রাধিকার ডেলিভারি চালু",
      timeRemaining: "বাকি",
      pendingReviewMsg: "অর্ডার নিশ্চিত ও প্রেসক্রিপশন যাচাই শেষ হলেই ১২ ঘণ্টার টাইমার শুরু হবে।",
      deliveryAddress: "ডেলিভারি ঠিকানা",
      orderedMedicines: "অর্ডারকৃত ওষুধ",
      steps: {
        placed: { label: "অর্ডার গৃহীত", desc: "অর্ডারের তথ্য পাওয়া গেছে" },
        review: { label: "প্রেসক্রিপশন যাচাই", desc: "ফার্মাসিস্ট পর্যালোচনা" },
        confirmed: { label: "অর্ডার নিশ্চিত", desc: "১২-ঘণ্টা টাইমার চালু" },
        preparing: { label: "ওষুধ প্রস্তুত হচ্ছে", desc: "ব্যাচ পিকিং ও মান যাচাই" },
        packed: { label: "অর্ডার প্যাকড", desc: "সুরক্ষিতভাবে সিল করা হয়েছে" },
        outForDelivery: { label: "ডেলিভারির জন্য বেরিয়েছে", desc: "আপনার শিলিগুড়ি ঠিকানার পথে" },
        delivered: { label: "ডেলিভারি সম্পন্ন", desc: "সুরক্ষিতভাবে হস্তান্তরিত" },
      },
    },
  },

  ne: {
    meta: {
      englishMedsNote: "औषधिको नाम र विवरण सधैं English मै रहनेछ",
      selectLanguage: "भाषा छान्नुहोस्",
    },
    nav: {
      deliveryPromise: "१२ घण्टा भित्र डेलिभरी",
      acrossSiliguri: "सिलिगुडी भरि",
      freeDeliveryAbove: "₹४९९ भन्दा माथिको अर्डरमा निःशुल्क डेलिभरी",
      trackMyOrder: "मेरो अर्डर ट्र्याक गर्नुहोस्",
      whatsappEmailUpdates: "WhatsApp र इमेल अपडेट",
      siliguriArea: "सिलिगुडी क्षेत्र:",
      change: "बदल्नुहोस्",
      hoursBadge: "१२ घण्टा",
      trackOrder: "अर्डर ट्र्याक",
      uploadRx: "पर्चा अपलोड",
      uploadRxShort: "Rx",
      rxAttached: "पर्चा संलग्न",
      rxShortCount: "Rx",
      requestMedicine: "औषधि माग",
      cart: "कार्ट",
      backToStore: "स्टोरमा फर्कनुहोस्",
      storeShort: "स्टोर",
    },
    hero: {
      badge: "सिलिगुडीको अनलाइन फार्मेसी",
      titlePrefix: "औषधि छिटो मगाउनुहोस्",
      titleHighlight: "सिलिगुडीमा १२ घण्टा भित्र डेलिभरी",
      subtitle: "औषधि खोज्नुहोस् वा डाक्टरको पर्चा अपलोड गर्नुहोस्।",
      searchPlaceholder: "औषधि खोज्नुहोस् (जस्तै Dolo 650, Pan 40)...",
      clearSearchAria: "खोज खाली गर्नुहोस्",
      uploadPrescription: "डाक्टरको पर्चा अपलोड गर्नुहोस्",
      addUnlistedMedicine: "औषधि भेटिएन? यहाँ नाम लेख्नुहोस्",
      instantMatchesFor: "तुरुन्त नतिजा:",
      viewInCatalog: "तल सूचीमा हेर्नुहोस् ↓",
      clear: "हटाउनुहोस्",
      notListedTitle: "सूचीमा छैन? तैपनि हामी पुर्याउँछौं!",
      notListedDesc: "औषधिको नाम लेखेर अनुरोध थप्नुहोस्।",
      requestCustomShort: "माग",
      moreMatchingBelow: "थप औषधिहरू तल सूचीमा हेर्नुहोस् ↓",
      step1Title: "औषधि वा पर्चा",
      step1Desc: "खोज्नुहोस् वा फोटो अपलोड",
      step2Title: "ठेगाना राख्नुहोस्",
      step2Desc: "सिलिगुडी पिनकोड र GPS",
      step3Title: "COD / UPI भुक्तानी",
      step3Desc: "१२ घण्टा भित्र डेलिभरी",
      coverageOverline: "सिलिगुडी स्थानीय सेवा",
      slaCheckerTitle: "डेलिभरी क्षेत्र र समय जाँच",
      deliveryAddressLabel: "डेलिभरी ठेगाना / क्षेत्र",
      detectingLocation: "हालको स्थान पत्ता लगाउँदै...",
      useCurrentLocation: "मेरो स्थान प्रयोग गर्नुहोस्",
      detectedLocationOverline: "पत्ता लागेको स्थान",
      switchBackGps: "GPS स्थानमा फर्कनुहोस्",
      serviceableHeadline: "सेवा उपलब्ध: १२ घण्टा भित्र डेलिभरी",
      deliveringDirectlyTo: "सिधै तपाईंको स्थानमा डेलिभरी:",
      deliveringTo: "डेलिभरी क्षेत्र:",
      selectLocation: "ठेगाना लेख्नुहोस्",
      enterAddressPlaceholder: "क्षेत्र, टोल वा घर नम्बर लेख्नुहोस्",
      pincodePlaceholder: "पिनकोड",
      saveLocation: "सेभ गर्नुहोस्",
      countdownNote:
        "अर्डर पुष्टि भएपछि र पर्चा (आवश्यक भएमा) फार्मासिस्टले जाँच गरेपछि १२ घण्टाको समय सुरु हुन्छ।",
      slaTimeValue: "१२ घण्टा",
      slaLabel: "निश्चित समय",
      genuineValue: "१००%",
      genuineLabel: "सक्कली औषधि",
      freeOrderLabel: "₹४९९+ मा निःशुल्क",
      youCanAlsoOrderVia: "तपाईं यसरी पनि अर्डर गर्न सक्नुहुन्छ",
      whatsappOrder: "WhatsApp",
      callOrder: "कल गर्नुहोस्",
    },
    catalog: {
      categories: {
        All: "सबै",
        "Fever & Pain": "ज्वरो र दुखाइ",
        "Cold & Cough": "रुघा र खोकी",
        "Gastric & Digestion": "ग्यास्ट्रिक र पाचन",
        "Diabetes Care": "मधुमेह (सुगर)",
        "Heart & BP": "मुटु र बीपी",
        "Vitamins & Wellness": "भिटामिन र स्वास्थ्य",
        "Antibiotics (Rx)": "एन्टिबायोटिक्स (Rx)",
        "Skin & First Aid": "छाला र प्राथमिक उपचार",
        "Baby & Mother Care": "आमा र शिशु हेरचाह",
      },
      hideRxOnly: "Rx औषधि मात्र लुकाउनुहोस्",
      allAvailableMedicines: "उपलब्ध सबै औषधिहरू",
      resetFilters: "फिल्टर रिसेट गर्नुहोस्",
      emptyTitle: "यो औषधि चाहियो? हामी १२ घण्टा भित्र पुर्याउँछौं!",
      emptyDesc: "कस्टम अनुरोधको रूपमा थप्नुहोस्, हाम्रो सिलिगुडी फार्मासिस्टले पुष्टि गरी घरमै पठाउनेछन्।",
      addCustomToOrder: "अर्डरमा कस्टम औषधि थप्नुहोस्",
      add: "थप्नुहोस्",
      off: "छुट",
      popular: "लोकप्रिय",
      rxRequired: "Rx आवश्यक",
      bannerOverline: "सिलिगुडीमा सबै औषधि उपलब्ध",
      bannerTitle: "तपाईंले खोजेको ट्याब्लेट, सिरप वा पर्चाको औषधि भेटिएन?",
      bannerDesc:
        "औषधिको नाम लेख्नुहोस् वा डाक्टरको पर्चा अपलोड गर्नुहोस्। सिलिगुडीमा १२ घण्टा भित्र Cash on Delivery वा Dynamic UPI QR मार्फत पाउनुहोस्।",
      requestCustomBtn: "कस्टम औषधि अनुरोध",
      viewCartAndOrder: "कार्ट हेर्नुहोस् र अर्डर गर्नुहोस्",
      item: "आइटम",
      items: "आइटम",
    },
    footer: {
      desc: "सिलिगुडी, पश्चिम बंगालको इजाजतपत्र प्राप्त अनलाइन फार्मेसी। दर्ता भएका फार्मासिस्टद्वारा जाँच गरिएको सक्कली औषधि र १२ घण्टामा डेलिभरी।",
      licensedDispensing: "इजाजतपत्र प्राप्त फार्मेसी",
      deliveryWithin12Hours: "१२ घण्टा भित्र डेलिभरी",
      codAndUpi: "COD र UPI QR भुक्तानी",
      rightsReserved: "MED GHAR (medghar.in). सर्वाधिकार सुरक्षित।",
      deliveryPolicy: "१२-घण्टा डेलिभरी नीति",
      terms: "नियम र सर्तहरू",
      privacy: "गोपनीयता नीति",
      trackOrder: "अर्डर ट्र्याक",
      admin: "एडमिन",
      founderLabel: "संस्थापक (Founder):",
      emailLabel: "इमेल:",
    },
    productModal: {
      genericComposition: "जेनेरिक संरचना:",
      mrp: "MRP",
      save: "बचत",
      packaging: "प्याकेजिङ:",
      inStock: "स्टकमा उपलब्ध",
      outOfStock: "स्टक सकिएको",
      delivered12Hours: "१२ घण्टा भित्र डेलिभरी",
      rxLawTitle: "कानूनी रूपमा डाक्टरको पर्चा अनिवार्य",
      rxLawBody:
        "यो एक शेड्यूल प्रिस्क्रिप्शन औषधि हो। पठाउनु अघि वैध डाक्टरको पर्चा अपलोड वा देखाउनु अनिवार्य छ। हाम्रो सिलिगुडी फार्मासिस्टले अर्डर अघि जाँच गर्नेछन्।",
      overviewTitle: "औषधिको जानकारी र प्रयोग",
      manufacturerBrand: "निर्माता / ब्रान्ड",
      dosageForm: "औषधिको रूप",
      genuineStock: "सिलिगुडी सक्कली स्टक",
      close: "बन्द गर्नुहोस्",
      addToCart: "कार्टमा थप्नुहोस्",
      addAnother: "अर्को थप्नुहोस्",
    },
    cartDrawer: {
      medicineCart: "औषधि कार्ट",
      checkoutTitle: "सिलिगुडी १२-घण्टा चेकआउट",
      orderPlacedTitle: "अर्डर सफलतापूर्वक भयो",
      freeAbove: "₹४९९ माथि निःशुल्क",
      emptyTitle: "तपाईंको कार्ट खाली छ",
      emptyDesc: "सूचीबाट औषधि खोज्नुहोस्, पर्चा अपलोड गर्नुहोस्, वा अन्य औषधि माग गर्नुहोस्।",
      uploadRxBtn: "पर्चा अपलोड गर्नुहोस् (Rx)",
      requestUnlistedBtn: "नभएको औषधि माग",
      unlockedFreeDelivery: "तपाईंले १२ घण्टामा निःशुल्क डेलिभरी पाउनुभयो!",
      addMoreForFree: "निःशुल्क डेलिभरीको लागि थप",
      moreForFreeEnd: "थप्नुहोस् (सामान्य शुल्क ₹४०)।",
      unlistedCustomHeader: "माग गरिएका कस्टम औषधिहरू",
      qty: "संख्या",
      rxFilesHeader: "संलग्न पर्चा फाइलहरू",
      slaNote: "अर्डर पुष्टि र पर्चा जाँच भएपछि १२ घण्टाको डेलिभरी समय सुरु हुनेछ।",
      rxWarningCheckout:
        "तपाईंको कार्टमा Rx (पर्चा चाहिने) औषधिहरू छन्। पठाउनु अघि हाम्रो फार्मासिस्टले जाँच गर्नेछन्।",
      customerNameLabel: "ग्राहकको नाम *",
      customerNamePlaceholder: "जस्तै: राहुल शर्मा",
      phoneLabel: "मोबाइल / WhatsApp (१० अंक) *",
      phonePlaceholder: "जस्तै: 9832012345",
      emailLabel: "इमेल (वैकल्पिक, रसिदको लागि)",
      gpsTitle: "GPS लोकेसन पिन (सिफारिस गरिएको)",
      gpsDesc: "राइडरलाई तपाईंको घर पत्ता लगाउन मद्दत गर्छ।",
      pinGps: "GPS पिन",
      detecting: "खोज्दै...",
      map: "नक्सा",
      areaLabel: "सिलिगुडी क्षेत्र / वार्ड *",
      pincodeLabel: "पिनकोड *",
      addressLabel: "पूरा घर / फ्ल्याट / बाटोको ठेगाना *",
      addressPlaceholder: "घर नं., भवन, गल्ली / वार्ड...",
      landmarkLabel: "नजिकको पहिचान (वैकल्पिक)",
      landmarkPlaceholder: "जस्तै: सिटी सेन्टर नजिक",
      instructionsLabel: "डेलिभरी निर्देशन (वैकल्पिक)",
      instructionsPlaceholder: "जस्तै: आउनु अघि फोन गर्नुहोस्",
      paymentHeading: "भुक्तानी विधि छान्नुहोस् (२ विकल्प)",
      codTitle: "१. क्यास अन डेलिभरी (COD)",
      codDesc: "डेलिभरीमा नगद भुक्तानी गर्नुहोस्।",
      upiTitle: "२. UPI QR कोड",
      upiDesc: "GPay, PhonePe, Paytm, BHIM बाट स्क्यान गर्नुहोस्।",
      exactPayable: "कुल तिर्नुपर्ने:",
      pendingVerification: "प्रमाणीकरण बाँकी",
      scanAnyUpi: "कुनै पनि UPI एपबाट स्क्यान गर्नुहोस्",
      generatingQr: "QR बन्दैछ...",
      merchantUpiId: "मर्चेन्ट UPI ID:",
      copyUpiId: "UPI ID कपी",
      copied: "कपी भयो!",
      directPayTitle: "मोबाइल UPI एपबाट सिधै तिर्नुहोस्:",
      payWithPhonePe: "PhonePe बाट तिर्नुहोस्",
      otherUpiApps: "⚡ अन्य UPI एपहरू",
      tapToPayNote: "सिधै तिर्न माथि ट्याप गर्नुहोस् वा QR कोड स्क्यान गर्नुहोस्।",
      dynamicUpiPayment: "डाइनामिक UPI भुक्तानी",
      saveQrCode: "QR कोड सेभ गर्नुहोस्",
      directPayOnMobile: "मोबाइलबाट सिधै भुक्तानी:",
      prefilledNote: "तोकिएको रकम सहित PhonePe / GPay खोल्न माथि क्लिक गर्नुहोस्।",
      verificationPolicyTitle: "प्रमाणीकरण नियम:",
      verificationPolicyBody: "UPI एपमा भुक्तानी गरेपछि तल १२ अंकको UTR नम्बर पेश गर्नुहोस्।",
      submitUtrLabel: "१२ अंकको UPI UTR / रेफरेन्स नम्बर राख्नुहोस्",
      submitUtrBtn: "UTR पठाउनुहोस्",
      submitting: "पठाउँदै...",
      utrSuccessMsg: "UTR सफलतापूर्वक पेश भयो! एडमिनले जाँच गर्नेछन्।",
      codReadyNote: "डेलिभरीको समयमा सही नगद रकम तयार राख्नुहोस्।",
      orderDetails: "अर्डर विवरण",
      unlistedTag: "(कस्टम)",
      quoteTbd: "मूल्य पछि",
      totalAmount: "कुल रकम",
      subtotal: "उप-योग",
      confirmedByPharmacist: "फार्मासिस्टद्वारा तय",
      deliveryFeeLabel: "सिलिगुडी डेलिभरी शुल्क (१२ घण्टा भित्र)",
      free: "निःशुल्क",
      totalPayable: "कुल तिर्नुपर्ने",
      tbd: "तय हुनेछ",
      proceedCheckout: "१२-घण्टा चेकआउटमा जानुहोस्",
      back: "पछाडि",
      placingOrder: "अर्डर हुँदैछ...",
      placeOrder: "अर्डर पुष्टि गर्नुहोस्",
      continueBrowsing: "थप औषधि हेर्नुहोस्",
      orderHeadingPrefix: "अर्डर #",
      paymentCodPrefix: "भुक्तानी: क्यास अन डेलिभरी",
      payViaMobileLabel: "PhonePe / GPay मोबाइल नं.:",
      copyMobileNo: "नम्बर कपी गर्नुहोस्",
      copiedMobile: "नम्बर कपी भयो!",
      paySafeTitle: "सुरक्षित भुक्तानी गर्ने तरिका (बिना रोक):",
      paySafeBody: "सुरक्षाका कारण ब्राउजर लिङ्क UPI एपहरूले रोक्छन्। आफ्नो PhonePe, GPay वा Paytm खोलेर माथिको मोबाइल नम्बर, UPI ID वा QR कोड स्क्यान गरी भुक्तानी गर्नुहोस्।",
    },
    customModal: {
      title: "नभएको औषधि अनुरोध गर्नुहोस्",
      subtitle: "सिलिगुडीमा १२ घण्टा भित्र डेलिभरी",
      nameLabel: "औषधिको नाम, पावर र प्रकार (English मा लेख्नुहोस्) *",
      quantityLabel: "संख्या",
      noteLabel: "प्याकेजिङ / नोट (वैकल्पिक)",
      notePlaceholder: "जस्तै: १० ट्याब्लेटको १ पत्ता / १००ml सिरप",
      infoBanner:
        "हाम्रो सिलिगुडी फार्मासिस्टले तुरुन्त उपलब्धता जाँच गरी मूल्य पठाउनुहुनेछ। दैलोमा Cash on Delivery वा UPI QR बाट तिर्नुहोस्।",
      cancel: "रद्द गर्नुहोस्",
      addedToOrder: "अर्डरमा थपियो",
      addToOrder: "अर्डरमा थप्नुहोस्",
    },
    rxModal: {
      title: "डाक्टरको पर्चा (Rx) अपलोड गर्नुहोस्",
      subtitle: "स्वीकृति पछि सिलिगुडीमा १२ घण्टा भित्र डेलिभरी",
      notesLabel: "डाक्टरको निर्देशन वा खुराक नोट (वैकल्पिक)",
      notesPlaceholder: "जस्तै: १० दिनको लागि दिनुहोस् / प्याक गर्नु अघि फोन गर्नुहोस्...",
      policyTitle: "फार्मासिस्ट जाँच र १२-घण्टा SLA नीति:",
      policyBullet1: "औषधि दिनु अघि हाम्रो सिलिगुडी दर्ता फार्मासिस्टले पर्चा जाँच गर्नुहुन्छ।",
      policyBullet2: "अर्डर पुष्टि र पर्चा स्वीकृत भए लगत्तै १२ घण्टाको डेलिभरी समय सुरु हुन्छ।",
      policyBullet3: "दैलोमा Cash on Delivery वा UPI Dynamic QR बाट भुक्तानी गर्नुहोस्।",
      saveKeepBrowsing: "सेभ गरी हेर्नुहोस्",
      cancel: "रद्द गर्नुहोस्",
      proceedToOrder: "अर्डरको लागि अघि बढ्नुहोस्",
      attachMore: "थप पर्चा पृष्ठ संलग्न गर्नुहोस्",
      attachRequired: "डाक्टरको पर्चा राख्नुहोस् (शेड्यूल औषधिको लागि अनिवार्य)",
      uploadPhotoOrPdf: "डाक्टरको पर्चा अपलोड गर्नुहोस् (फोटो वा PDF)",
      uploaderHint: "JPG, PNG, WebP वा PDF। पठाउनु अघि सिलिगुडी फार्मासिस्टद्वारा जाँच गरिनेछ।",
      camera: "क्यामेरा",
      processing: "प्रक्रिया हुँदै...",
      chooseFile: "फाइल / फोटो छान्नुहोस्",
      pdfDoc: "PDF कागजात",
      rxPhoto: "पर्चा फोटो",
    },
    trackOrder: {
      badge: "१२ घण्टा भित्र डेलिभरी • सिलिगुडी ट्र्याकिङ",
      title: "आफ्नो औषधि डेलिभरी ट्र्याक गर्नुहोस्",
      subtitle: "लाइभ स्थिति र डेलिभरी समय हेर्न आफ्नो Order ID राख्नुहोस्।",
      placeholder: "जस्तै: MED-82910",
      trackBtn: "अर्डर ट्र्याक गर्नुहोस्",
      orderHash: "अर्डर #",
      placedOn: "अर्डर मिति:",
      totalPayable: "कुल तिर्नुपर्ने",
      slaTitle: "१२-घण्टा सिलिगुडी डेलिभरी प्रतिबद्धता",
      confirmedOn: "अर्डर पुष्टि:",
      promisedDeliveryBefore: "डेलिभरी समयसीमा:",
      overdueMsg: "केही ढिला — प्राथमिकता डेलिभरी सक्रिय",
      timeRemaining: "बाँकी",
      pendingReviewMsg: "अर्डर पुष्टि र पर्चा जाँच पूरा भएपछि १२-घण्टाको टाइमर सुरु हुनेछ।",
      deliveryAddress: "डेलिभरी ठेगाना",
      orderedMedicines: "अर्डर गरिएका औषधिहरू",
      steps: {
        placed: { label: "अर्डर प्राप्त", desc: "अर्डर विवरण प्राप्त भयो" },
        review: { label: "पर्चा जाँच", desc: "फार्मासिस्ट प्रमाणीकरण" },
        confirmed: { label: "अर्डर पुष्टि", desc: "१२-घण्टा समय सक्रिय" },
        preparing: { label: "अर्डर तयार हुँदै", desc: "प्याकिङ र गुणस्तर जाँच" },
        packed: { label: "अर्डर प्याक भयो", desc: "सुरक्षित सिलबन्दी" },
        outForDelivery: { label: "डेलिभरीको लागि निस्कियो", desc: "तपाईंको सिलिगुडी ठेगानातर्फ" },
        delivered: { label: "डेलिभर भयो", desc: "सुरक्षित रूपमा बुझाइयो" },
      },
    },
  },
};
