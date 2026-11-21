export const transactionMessages = Object.freeze({
  checkout: Object.freeze({
    steps: Object.freeze(['Cart', 'Delivery', 'Details', 'Payment', 'Confirmation']),
    pickupPointTypes: Object.freeze({
      parcelLocker: 'Parcel locker',
      servicePoint: 'Posti service point',
    }),
    quantityUpdateFailed: 'The quantity could not be updated.',
    addressRequired: 'Enter the address, postcode and city before searching.',
    postcodeInvalid: 'Enter a five-digit Finnish postcode.',
    pickupSearchFailed: 'The pickup-point search failed. Please try again.',
    pickupSearchEmpty:
      'No pickup points were found. Try another postcode or a more precise address.',
    submitFailed: 'The order could not be placed.',
    loadingCart: 'Loading the shopping cart...',
    successMessage:
      'Thank you for your order! Your order has been received. You will receive a personal confirmation by email within 1-2 working days.',
    // Used instead of successMessage and paidBody during a shipping pause.
    successMessageDuringPause: Object.freeze({
      christmas:
        'Thank you for your order! Your order has been received. During the Christmas break, your personal confirmation email may be delayed.',
      break:
        'Thank you for your order! Your order has been received. During the break, your personal confirmation email may be delayed.',
    }),
    paidBodyDuringPause: Object.freeze({
      christmas:
        'Thank you for your order! Payment is confirmed. During the Christmas break, your personal order confirmation email may be delayed.',
      break:
        'Thank you for your order! Payment is confirmed. During the break, your personal order confirmation email may be delayed.',
    }),
    emptyMessage: 'The shopping cart is empty.',
    successCancellation:
      'If you want to cancel for a reason other than a product defect, you can use the',
    cancellationLink: 'cancellation notice form',
    successFollowUpLabel: 'Getting started with compost worms',
    emptyFollowUpLabel: 'View products',
    headings: Object.freeze({
      cart: 'Shopping cart',
      shipping: 'Delivery method',
      payment: 'Payment',
      contact: 'Contact details',
      summary: 'Order summary',
    }),
    unitPrice: ({ price }) => `${price} € each`,
    quantity: 'Quantity',
    fixedQuantity: 'Quantity 1',
    addOns: 'Add-ons',
    remove: 'Remove',
    productsSubtotal: 'Products',
    discountCode: 'Discount code',
    discountCodePlaceholder: '6 letters',
    applyDiscountCode: 'Apply code',
    removeDiscountCode: 'Remove code',
    discountCodeRequired: 'Enter a discount code.',
    discountInvalid: 'The discount code is not valid.',
    discountNotApplicable:
      'The discount code does not apply to the products in your cart.',
    discountNeedsApply:
      'Apply the discount code you entered or remove it before continuing.',
    discountCheckFailed: 'The discount code could not be checked.',
    discountApplied: 'The discount code has been applied.',
    discountSummary: ({ type, value }) =>
      type === 'percentage'
        ? `Discount (${value}%)`
        : type === 'free_shipping'
          ? 'Delivery discount'
          : 'Discount',
    continue: 'Continue',
    back: 'Back',
    retrySubmit: 'Try again',
    deliveryAddress: 'Delivery address',
    streetAddress: 'Street address',
    postcode: 'Postcode',
    city: 'City',
    country: 'Country',
    countryValue: 'Finland',
    freePrice: '0 €',
    searchingPickupPoints: 'Searching Posti pickup points...',
    searchPickupPoints: 'Search Posti pickup points',
    selectPickupPoint: 'Select a Posti pickup point',
    pickupPointPlaceholder: 'Select a pickup point from the list',
    estimatedPickupDate: 'Estimated pickup-ready date',
    estimatedDispatchDate: 'Estimated dispatch date',
    estimatedDateSuffix:
      'The actual dispatch date or the earliest pickup date will be confirmed in the order confirmation.',
    paymentChoiceLegend: 'Choose a payment method',
    stripePaymentLabel: 'Pay now with MobilePay or a card',
    stripePaymentDetail:
      'Payment takes place on Stripe’s secure hosted page. Apple Pay or Google Pay may appear on a supported device.',
    invoicePaymentLabel: 'Pay by email invoice',
    invoiceTimingPostal: 'I send the invoice by email after handing your order to Posti.',
    invoiceTimingLocal:
      'I send the invoice by email after you have collected your order.',
    localPickupNote:
      'Your order confirmation will tell you the earliest possible pickup date. Closer to the pickup date, I will send a link where you can book a pickup time that suits you. You collect the order at the time you choose from my home in Järvenpää.',
    fields: Object.freeze({
      name: 'Name',
      email: 'Email address',
      phone: 'Phone number',
      message: 'Message (optional)',
    }),
    total: 'Total',
    termsPrefix: 'By placing the order, you confirm that you have read the',
    termsLink: 'order and delivery terms',
    privacyLink: 'privacy notice',
    termsJoiner: 'and the',
    liveWormsWithdrawalNote:
      'Your order contains live worms, which cannot be returned under the right of withdrawal.',
    submitting: 'Placing order...',
    redirectingToStripe: 'Continuing to payment...',
    submitInvoice: 'Order and pay by invoice',
    submitStripe: 'Continue to payment',
    stripeUnavailable:
      'The payment page could not be opened. Your cart has been kept. Please try again shortly.',
    paymentOutcomes: Object.freeze({
      orderNumber: 'Order number',
      refresh: 'Check payment status again',
      checkingHeading: 'Checking your payment',
      checkingBody: 'Please wait while the payment is confirmed securely.',
      pendingHeading: 'Your payment is being confirmed',
      pendingBody:
        'Payment may have succeeded, but confirmation has not arrived yet. Do not pay for the order again.',
      unavailableHeading: 'Payment status is temporarily unavailable',
      unavailableBody:
        'Payment may have succeeded. Your cart has been kept. Wait and check again before attempting another payment.',
      cancelledHeading: 'You returned from the payment page',
      cancelledBody:
        'The payment attempt was cancelled. Your order details were restored for this browser session. You can edit the cart or contact details and then continue to a new payment page.',
      expiredHeading: 'The payment page has expired',
      expiredBody:
        'The unpaid order was discarded, but your cart was kept. You can continue to a new Stripe payment page.',
      paidHeading: 'Payment received',
      paidBody:
        'Thank you for your order! Payment is confirmed. You will receive a personal order confirmation by email within 1-2 working days.',
      refundedHeading: 'Payment refunded',
      refundedBody:
        'The Stripe payment for this order has been returned to the original payment method.',
    }),
    deliveryNoticeHeading: 'Delivery within Finland only',
    deliveryNoticeBody:
      'I deliver to addresses and Posti pickup points in Finland. I do not ship abroad. Local pickup is available in Järvenpää.',
  }),
  cancellation: Object.freeze({
    requiredError: 'Enter your name and email address.',
    submitFailed: 'The cancellation notice could not be sent.',
    submitFailedRetry:
      'The cancellation notice could not be sent. Please try again in a moment.',
    successHeading: 'Cancellation notice received',
    successBody:
      'You will receive an automatic acknowledgement by email. I will contact you separately about return and payment arrangements, depending on the order’s status and contents. The notice does not trigger an automatic Stripe refund.',
    fields: Object.freeze({
      name: 'Name',
      email: 'Email address',
      phone: 'Phone number (optional)',
      orderReference: 'Order number (if known)',
      orderReferencePlaceholder: 'For example, LRM-...',
      contactMethod: 'Preferred contact method',
      contactEmail: 'Email',
      phoneCall: 'Phone call',
      textMessage: 'Text message',
      whatsapp: 'WhatsApp message',
      scope: 'This notice concerns',
      fullScope: 'The whole order',
      partialScope: 'Part of the order',
      orderDetails: 'Order details',
      orderDetailsHint:
        'Describe your order so that the notice can be matched to the correct order. If you entered the exact order number above, no other order details are required.',
    }),
    submitting: 'Sending...',
    submit: 'Send cancellation notice',
  }),
  dataRequest: Object.freeze({
    genericSuccess:
      'If the details you entered match an order, you will soon receive an email with a download link. Check your spam folder as well.',
    requiredError: 'Enter the order number and email address.',
    submitFailed: 'The request could not be sent. Please try again in a moment.',
    successHeading: 'Request received',
    orderNumber: 'Order number',
    orderNumberPlaceholder: 'For example, LRM-260410120000AB',
    email: 'Email address used for the order',
    submitting: 'Sending...',
    submit: 'Send download link',
  }),
  download: Object.freeze({
    defaultFilename: 'lieromaa-order-data.json',
    invalidLink: 'The download link is invalid, has already been used or has expired.',
    downloadFailed: 'Your data could not be downloaded.',
    checking: 'Checking the download link...',
    missingLink: 'The download link is missing or has already been used.',
    downloading: 'Downloading...',
    download: 'Download your data as a JSON file',
  }),
  review: Object.freeze({
    genericError: 'The review could not be sent. Please try again in a moment.',
    missingLinkAddress: 'The review link is missing from the address.',
    linkCheckFailed: 'The review link could not be checked.',
    missingLink: 'The review link is missing.',
    ratingRequired: 'Choose a star rating before sending the review.',
    productRequired: 'Select at least one product to review.',
    checking: 'Checking the review link...',
    heading: 'Leave a review',
    orderFallback: 'Your order',
    testSuccess:
      'The test review was sent successfully. It was not saved and the link can still be used.',
    success:
      'Thank you for your review! It was saved for moderation and will appear on the site after a spam check.',
    nextSteps: 'You can continue with:',
    gettingStarted: 'Getting started with compost worms',
    products: 'View products',
    ratingLegend: 'Star rating',
    starLabel: ({ value }) => `${value} out of 5 stars`,
    testMode: 'In test mode, the review is not saved and the link does not expire.',
    productLegend: 'Which products are you reviewing?',
    productHelp:
      'Select the products covered by your review. I will check your selection before publication.',
    writtenLabel: 'Written review (optional)',
    writtenPlaceholder: 'What was your experience of the product or delivery?',
    privacyHelp:
      'Do not enter identifying personal information such as your full name, address, email address or phone number. Use a first name or nickname as your display name.',
    privateLabel: 'Private feedback for Joonas (optional)',
    privatePlaceholder:
      'If something did not work as expected, you can describe it here. This field will not be published on the site.',
    displayNameLabel: 'Display name (optional)',
    displayNamePlaceholder: 'For example, Alex or a nickname',
    moderationHelp:
      'The review is saved for moderation first. It will not appear on the site until it has been approved manually. The published review also shows which products you ordered, such as compost worms or compost fibre mix.',
    submitting: 'Sending review...',
    submit: 'Send review',
    mismatchEn:
      'This review link was created for an order handled in Finnish. You can still submit the review on this page.',
  }),
  pickup: Object.freeze({
    checking: 'Checking the booking link...',
    missingLinkAddress: 'The booking link is missing from the address.',
    linkCheckFailed: 'The booking link could not be checked.',
    genericError: 'The pickup time could not be booked. Please try again in a moment.',
    contactHelp: ({ email }) =>
      `You can also reply to the email you received or write to ${email}, and we will arrange the pickup.`,
    greeting: ({ firstName }) => (firstName ? `Hello ${firstName}!` : 'Hello!'),
    orderLabel: ({ orderId }) => `Order ${orderId}`,
    pickupDay: ({ date }) => `Earliest pickup date ${date}`,
    packages: ({ count }) => `${count} pcs`,
    optionsLegend: 'Choose a pickup time',
    waitingCooler:
      'Your order will wait in a foam cooler by my front door in Loutti, Järvenpää, during the time you choose, and you collect it yourself.',
    waitingComposter:
      'Your composter will wait where the foam cooler usually is, by my front door in Loutti, Järvenpää, during the time you choose, and you collect it yourself.',
    waitingComposterAndCooler:
      'Your composter will wait next to the foam cooler by my front door in Loutti, Järvenpää, during the time you choose, and the other products you ordered will be in the foam cooler. You collect the order yourself.',
    optionLabel: ({ start, end }) => `${start}-${end}`,
    deadlineHelp: ({ hour }) =>
      `Please book by ${hour}:00 on the day before the pickup. I will send detailed pickup instructions and the address to your email right after booking.`,
    noOptions: ({ phone, email }) =>
      `There are no pickup times available to book right now. Send a text message to ${phone} or write to ${email}, and we will arrange a pickup time together.`,
    selectRequired: 'Choose a pickup time before booking.',
    submit: 'Book pickup time',
    submitting: 'Booking the pickup time...',
    bookedHeading: 'Your pickup time is booked',
    readyHeading: 'Your order is ready for pickup',
    bookedTime: ({ weekday, date, start, end }) => `${weekday} ${date}, ${start}-${end}`,
    bookedEmailNote:
      'I have sent detailed pickup instructions, the address and a calendar entry to your email.',
    readyNote:
      'Your order is waiting at my front door. The pickup instructions and address are in your email.',
    cancelHelp: ({ phone, whatsappUrl }) =>
      `If you cannot make the pickup time, please let me know by replying to the email, by WhatsApp (${whatsappUrl}) or by text message to ${phone}.`,
    collected: 'Your order has already been collected. Thank you!',
    manual:
      'I will arrange the pickup with you separately. If you have any questions, reply to the email you received.',
  }),
  invoicePayment: Object.freeze({
    codeLabel: 'Payment code',
    codeHelp: 'The payment code is on your invoice and in the invoice email.',
    codeInvalid: 'The payment code was not recognised. Please check it on your invoice.',
    continue: 'Continue',
    checking: 'Looking up the invoice...',
    invoiceLabel: ({ invoiceNumber }) => `Invoice ${invoiceNumber}`,
    amountLabel: 'Amount due',
    dueDateLabel: 'Due date',
    pay: 'Pay now with MobilePay or a card',
    payDetail:
      'Payment takes place on a secure payment page, and your invoice is marked as paid at once. Apple Pay or Google Pay may appear on a supported device.',
    opening: 'Opening the payment page...',
    paidHeading: 'The invoice has been paid',
    paidText:
      'Thank you! Your payment has been received, and there is nothing else you need to do.',
    confirming: 'Thank you! Confirming your payment...',
    confirmSlow:
      'Confirming the payment is taking longer than usual. If the payment went through, it will be recorded on the invoice automatically, and you do not need to pay again.',
    unavailable:
      'The invoice cannot be paid online. You can pay it by bank transfer with the details on the invoice.',
    genericError:
      'The invoice could not be loaded. Please try again shortly or pay by bank transfer.',
    otherCode: 'Pay another invoice',
    otherLanguage: 'Näytä sivu suomeksi',
    contactHelp: ({ email }) =>
      `If you need help, reply to the invoice email or write to ${email}.`,
  }),
  orderValidation: Object.freeze({
    validation: 'Check the form details and try again.',
    required_field: 'Complete all required fields before placing the order.',
    field_too_long: 'One of the form fields is too long.',
    invalid_email: 'Enter a valid email address.',
    cart_invalid: 'The shopping cart could not be read. Reload the page and try again.',
    cart_empty: 'The shopping cart is empty.',
    payment_acknowledgement_required:
      'Confirm the payment method before placing the order.',
    payment_provider_invalid: 'Choose a payment method before placing the order.',
    stripe_disabled: 'Stripe payment is not currently available.',
    stripe_unavailable:
      'Stripe payment could not be processed just now. Your cart has been kept.',
    duplicate_order_mismatch:
      'The cart or order details changed after the earlier payment attempt. Check the order and try again.',
    payment_provider_change_forbidden:
      'The payment method can no longer be changed for this order.',
    payment_status_not_found: 'The payment status could not be found.',
    pickup_point_invalid:
      'Search for the selected Posti pickup point again before sending the order.',
    too_fast: 'The form was submitted too quickly. Wait a moment and try again.',
    invalid_product:
      'The order product details could not be verified. Reload the page and try again.',
    product_unavailable:
      'The selected pack size is not currently available. Reload the page and try again.',
    invalid_shipping_method: 'The selected delivery method is not valid.',
    invalid_postcode: 'Enter a five-digit Finnish postcode.',
    invalid_country: 'The delivery country must be Finland.',
    invalid_language: 'The language is invalid.',
    cart_validation_failed:
      'The order product details could not be verified. Reload the page and try again.',
    unknown_product: 'The shopping cart contains an unknown product.',
    prepared_bin_requires_worms:
      'The ready-to-use worm bin can only be ordered with compost worms.',
    prepared_bin_limit:
      'Each worm package can have no more than one ready-to-use worm bin.',
    small_fibre_mix_requires_worms:
      'The 150 g compost fibre mix can only be ordered as an add-on to a worm package.',
    worm_package_limit: 'The order contains too many worm packages.',
    worm_weight_limit: 'The order contains more worms than can currently be ordered.',
    fibre_mix_limit: 'The order contains too many packs of compost fibre mix.',
    invalid_discount_code: 'The discount code is not valid.',
    discount_not_applicable:
      'The discount code does not apply to the products in your cart.',
  }),
});

export default transactionMessages;
