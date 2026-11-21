export const transactionMessages = Object.freeze({
  checkout: Object.freeze({
    steps: Object.freeze(['Kori', 'Toimitus', 'Tiedot', 'Maksu', 'Vahvistus']),
    pickupPointTypes: Object.freeze({
      parcelLocker: 'Pakettiautomaatti',
      servicePoint: 'Postin palvelupiste',
    }),
    quantityUpdateFailed: 'Määrän päivittäminen epäonnistui.',
    addressRequired: 'Anna osoite, postinumero ja postitoimipaikka ennen hakua.',
    postcodeInvalid: 'Anna suomalainen 5-numeroinen postinumero.',
    pickupSearchFailed: 'Noutopisteiden haku epäonnistui.',
    pickupSearchEmpty:
      'Noutopisteitä ei löytynyt tällä haulla. Kokeile toista postinumeroa tai tarkempaa osoitetta.',
    submitFailed: 'Tilauksen lähetys epäonnistui.',
    loadingCart: 'Ladataan ostoskoria...',
    successMessage:
      'Kiitos tilauksesta! Tilaus on vastaanotettu. Saat manuaalisen vahvistuksen sähköpostiisi 1-2 arkipäivän sisällä.',
    // Used instead of successMessage and paidBody during a shipping pause.
    successMessageDuringPause: Object.freeze({
      christmas:
        'Kiitos tilauksesta! Tilaus on vastaanotettu. Joulutauon aikana manuaalisen vahvistuksen saapumisessa sähköpostiisi voi olla viivettä.',
      break:
        'Kiitos tilauksesta! Tilaus on vastaanotettu. Tauon aikana manuaalisen vahvistuksen saapumisessa sähköpostiisi voi olla viivettä.',
    }),
    paidBodyDuringPause: Object.freeze({
      christmas:
        'Kiitos tilauksesta! Maksu on vahvistettu. Joulutauon aikana manuaalisen tilausvahvistuksen saapumisessa sähköpostiisi voi olla viivettä.',
      break:
        'Kiitos tilauksesta! Maksu on vahvistettu. Tauon aikana manuaalisen tilausvahvistuksen saapumisessa sähköpostiisi voi olla viivettä.',
    }),
    emptyMessage: 'Ostoskori on tyhjä.',
    successCancellation:
      'Jos haluat tehdä peruuttamisilmoituksen muusta syystä kuin tuotteen virheen vuoksi, voit käyttää',
    cancellationLink: 'peruuttamisilmoituksen lomaketta',
    successFollowUpLabel: 'Lue kompostoinnin oppaat',
    emptyFollowUpLabel: 'Katso tuotteet',
    headings: Object.freeze({
      cart: 'Ostoskori',
      shipping: 'Toimitustapa',
      payment: 'Maksu',
      contact: 'Yhteystiedot',
      summary: 'Yhteenveto',
    }),
    unitPrice: ({ price }) => `${price} € / kpl`,
    quantity: 'Määrä',
    fixedQuantity: 'Määrä 1',
    addOns: 'Lisävalinnat',
    remove: 'Poista',
    productsSubtotal: 'Tuotteet',
    discountCode: 'Alennuskoodi',
    discountCodePlaceholder: '6 kirjainta',
    applyDiscountCode: 'Käytä koodi',
    removeDiscountCode: 'Poista koodi',
    discountCodeRequired: 'Syötä alennuskoodi.',
    discountInvalid: 'Alennuskoodi ei ole voimassa.',
    discountNotApplicable: 'Alennuskoodi ei koske ostoskorin tuotteita.',
    discountNeedsApply:
      'Ota syöttämäsi alennuskoodi käyttöön tai poista se ennen jatkamista.',
    discountCheckFailed: 'Alennuskoodin tarkistus epäonnistui.',
    discountApplied: 'Alennuskoodi on käytössä.',
    discountSummary: ({ type, value }) =>
      type === 'percentage'
        ? `Alennus (${value} %)`
        : type === 'free_shipping'
          ? 'Toimitusalennus'
          : 'Alennus',
    continue: 'Jatka',
    back: 'Takaisin',
    retrySubmit: 'Yritä uudelleen',
    deliveryAddress: 'Toimitusosoite',
    streetAddress: 'Katuosoite',
    postcode: 'Postinumero',
    city: 'Postitoimipaikka',
    country: 'Maa',
    countryValue: 'Suomi',
    freePrice: '0 €',
    searchingPickupPoints: 'Haetaan Postin noutopaikkoja...',
    searchPickupPoints: 'Hae Postin noutopaikat',
    selectPickupPoint: 'Valitse Postin noutopaikka',
    pickupPointPlaceholder: 'Valitse noutopaikka listasta',
    estimatedPickupDate: 'Arvioitu noutovalmiuspäivä',
    estimatedDispatchDate: 'Arvioitu lähetyspäivä',
    estimatedDateSuffix:
      'Todellinen lähetyspäivä tai aikaisin noutopäivä vahvistetaan tilausvahvistuksessa.',
    paymentChoiceLegend: 'Valitse maksutapa',
    stripePaymentLabel: 'Maksa nyt MobilePaylla tai kortilla',
    stripePaymentDetail:
      'Maksu tapahtuu Stripen suojatulla maksusivulla. Apple Pay tai Google Pay voi näkyä tuetulla laitteella.',
    invoicePaymentLabel: 'Maksa sähköpostilaskulla',
    invoiceTimingPostal:
      'Lasku lähetetään, kun tilaus on toimitettu Postin kuljetettavaksi.',
    invoiceTimingLocal: 'Lasku lähetetään noudon jälkeen.',
    localPickupNote:
      'Saat tiedon aikaisimmasta mahdollisesta noutopäivästä tilausvahvistuksessa. Lähempänä noutopäivää lähetän linkin, josta voit varata sinulle sopivan noutoajan. Tilaus noudetaan valitsemanasi ajankohtana asunnoltani Järvenpäästä.',
    fields: Object.freeze({
      name: 'Nimi',
      email: 'Sähköposti',
      phone: 'Puhelinnumero',
      message: 'Viesti (valinnainen)',
    }),
    total: 'Yhteensä',
    termsPrefix: 'Tilaamalla vahvistat, että olet tutustunut',
    termsLink: 'tilaus- ja toimitusehtoihin',
    privacyLink: 'tietosuojaselosteeseen',
    termsJoiner: 'sekä',
    liveWormsWithdrawalNote:
      'Tilauksessa on eläviä matoja, joilla ei ole peruuttamisoikeutta.',
    submitting: 'Lähetetään tilausta...',
    redirectingToStripe: 'Siirrytään maksamaan...',
    submitInvoice: 'Tilaa ja maksa laskulla',
    submitStripe: 'Siirry maksamaan',
    stripeUnavailable:
      'Maksusivua ei voitu avata. Ostoskori säilyi. Yritä hetken kuluttua uudelleen.',
    paymentOutcomes: Object.freeze({
      orderNumber: 'Tilausnumero',
      refresh: 'Tarkista maksun tila uudelleen',
      checkingHeading: 'Maksua tarkistetaan',
      checkingBody: 'Odota hetki. Maksun vahvistusta tarkistetaan turvallisesti.',
      pendingHeading: 'Maksua vahvistetaan',
      pendingBody:
        'Maksu voi olla onnistunut, mutta vahvistus ei ole vielä saapunut. Älä maksa tilausta uudelleen.',
      unavailableHeading: 'Maksun tilaa ei voitu tarkistaa',
      unavailableBody:
        'Maksu on voinut onnistua. Ostoskori säilyi. Odota hetki ja tarkista tila uudelleen ennen uutta maksuyritystä.',
      cancelledHeading: 'Palasit maksusivulta',
      cancelledBody:
        'Maksuyritys peruttiin. Tilaustiedot palautettiin tähän selainistuntoon. Voit muokata ostoskoria tai yhteystietoja ja jatkaa sitten uudelle maksusivulle.',
      expiredHeading: 'Maksusivu vanheni',
      expiredBody:
        'Maksamaton tilaus poistettiin, mutta ostoskori säilyi. Voit jatkaa uudelle Stripe-maksusivulle.',
      paidHeading: 'Maksu vastaanotettu',
      paidBody:
        'Kiitos tilauksesta! Maksu on vahvistettu. Saat manuaalisen tilausvahvistuksen sähköpostiisi 1-2 arkipäivän sisällä.',
      refundedHeading: 'Maksu on hyvitetty',
      refundedBody: 'Tilauksen Stripe-maksu on palautettu alkuperäiselle maksutavalle.',
    }),
    deliveryNoticeHeading: 'Toimitus vain Suomeen',
    deliveryNoticeBody:
      'Toimitamme osoitteisiin ja Postin noutopisteisiin Suomessa. Paikallinen nouto on saatavilla Järvenpäässä.',
  }),
  cancellation: Object.freeze({
    requiredError: 'Täytä nimi ja sähköposti.',
    submitFailed: 'Peruuttamisilmoituksen lähetys epäonnistui.',
    submitFailedRetry:
      'Peruuttamisilmoituksen lähetys epäonnistui. Yritä hetken kuluttua uudelleen.',
    successHeading: 'Peruuttamisilmoitus vastaanotettu',
    successBody:
      'Saat automaattisen vahvistuksen sähköpostiisi. Olen erikseen yhteydessä palautus- ja maksujärjestelyistä tilauksen tilanteen ja sisällön mukaan. Ilmoitus ei käynnistä automaattista Stripe-hyvitystä.',
    fields: Object.freeze({
      name: 'Nimi',
      email: 'Sähköposti',
      phone: 'Puhelinnumero (valinnainen)',
      orderReference: 'Tilausnumero (jos tiedossa)',
      orderReferencePlaceholder: 'Esimerkiksi LRM-...',
      contactMethod: 'Toivottu yhteydenottotapa',
      contactEmail: 'Sähköposti',
      phoneCall: 'Puhelu',
      textMessage: 'Tekstiviesti',
      whatsapp: 'WhatsApp-viesti',
      scope: 'Ilmoitus koskee',
      fullScope: 'Koko tilausta',
      partialScope: 'Osaa tilauksesta',
      orderDetails: 'Tilauksen tiedot',
      orderDetailsHint:
        'Kerro omin sanoin tilauksestasi, jotta peruutusilmoitus saadaan kohdennettua oikealle tilaukselle. Jos syötit ylempänä tarkan tilausnumeron, tilauksen muita tietoja ei tarvita.',
    }),
    submitting: 'Lähetetään...',
    submit: 'Vahvista peruuttamisilmoituksen lähetys',
  }),
  dataRequest: Object.freeze({
    genericSuccess:
      'Jos antamasi tiedot vastaavat tilausta, saat sähköpostiisi pian linkin tietojen lataamiseen. Tarkista myös roskapostikansio.',
    requiredError: 'Täytä tilausnumero ja sähköpostiosoite.',
    submitFailed: 'Pyyntöä ei voitu lähettää. Yritä hetken kuluttua uudelleen.',
    successHeading: 'Pyyntö vastaanotettu',
    orderNumber: 'Tilausnumero',
    orderNumberPlaceholder: 'Esim. LRM-260410120000AB',
    email: 'Tilaukseen liitetty sähköpostiosoite',
    submitting: 'Lähetetään...',
    submit: 'Lähetä latauslinkki',
  }),
  download: Object.freeze({
    defaultFilename: 'lieromaa-tilaustiedot.json',
    invalidLink: 'Latauslinkki on virheellinen, käytetty tai vanhentunut.',
    downloadFailed: 'Tietojen lataaminen epäonnistui.',
    checking: 'Tarkistetaan latauslinkkiä...',
    missingLink: 'Latauslinkki puuttuu tai se on jo käytetty.',
    downloading: 'Ladataan...',
    download: 'Lataa tiedot JSON-tiedostona',
  }),
  review: Object.freeze({
    genericError: 'Arvostelun lähetys epäonnistui. Yritä hetken kuluttua uudelleen.',
    missingLinkAddress: 'Arvostelulinkki puuttuu osoitteesta.',
    linkCheckFailed: 'Arvostelulinkin tarkistus epäonnistui.',
    missingLink: 'Arvostelulinkki puuttuu.',
    ratingRequired: 'Valitse tähtiarvio ennen lähetystä.',
    productRequired: 'Valitse vähintään yksi tuote, jota arvostelu koskee.',
    checking: 'Tarkistetaan arvostelulinkkiä...',
    heading: 'Jätä arvostelu',
    orderFallback: 'Tilauksesi',
    testSuccess:
      'Testiarvostelun lähetys onnistui. Testiarvostelua ei tallenneta eikä se estä linkin käyttöä uudelleen.',
    success:
      'Kiitos arvostelusta! Se tallennettiin tarkistettavaksi ja näkyy sivustolla, kun se on tarkastettu roskapostin varalta.',
    nextSteps: 'Seuraavaksi voit jatkaa näistä:',
    gettingStarted: 'Ensimmäiset 30 päivää uudessa matokompostorissa',
    products: 'Matokompostoinnin oppaat',
    ratingLegend: 'Tähtiarvio',
    starLabel: ({ value }) => `${value} / 5 tähteä`,
    testMode: 'Testitilassa lähetystä ei tallenneta eikä linkki vanhene.',
    productLegend: 'Mitä tuotteita arvostelu koskee?',
    productHelp:
      'Valitse tuotteet, joihin arvostelusi liittyy. Tarkistan valinnan vielä ennen julkaisua.',
    writtenLabel: 'Kirjoitettu arvostelu (valinnainen)',
    writtenPlaceholder: 'Millainen kokemus sinulla oli tuotteesta tai toimituksesta?',
    privacyHelp:
      'Älä kirjoita lomakkeelle tunnistettavia henkilötietoja, kuten koko nimeä, osoitetta, sähköpostiosoitetta tai puhelinnumeroa. Käytä näyttönimenä etunimeä tai nimimerkkiä.',
    privateLabel: 'Yksityinen palaute Joonakselle (valinnainen)',
    privatePlaceholder:
      'Jos jokin ei toiminut odotetusti, voit kertoa sen tässä. Tätä kenttää ei julkaista sivustolla.',
    displayNameLabel: 'Näyttönimi (valinnainen)',
    displayNamePlaceholder: 'Esim. Matti tai Nimimerkki',
    moderationHelp:
      'Arvostelu tallennetaan ensin tarkistettavaksi. Se ei näy sivustolla ennen manuaalista hyväksyntää. Julkaistun arvostelun yhteydessä näkyy, mitä tuotteita tilasit, esimerkiksi kompostimadot tai kuituseos.',
    submitting: 'Lähetetään arvostelua...',
    submit: 'Lähetä arvostelu',
    mismatchEn:
      'Tämä arvostelulinkki kuuluu englanniksi käsiteltyyn tilaukseen. Voit silti lähettää arvostelun tällä sivulla.',
  }),
  pickup: Object.freeze({
    checking: 'Tarkistetaan varauslinkkiä...',
    missingLinkAddress: 'Varauslinkki puuttuu osoitteesta.',
    linkCheckFailed: 'Varauslinkin tarkistus epäonnistui.',
    genericError: 'Noutoajan varaus epäonnistui. Yritä hetken kuluttua uudelleen.',
    contactHelp: ({ email }) =>
      `Voit myös vastata saamaasi sähköpostiin tai kirjoittaa osoitteeseen ${email}, niin sovitaan nouto.`,
    greeting: ({ firstName }) => (firstName ? `Hei ${firstName}!` : 'Hei!'),
    orderLabel: ({ orderId }) => `Tilaus ${orderId}`,
    pickupDay: ({ date }) => `Aikaisin noutopäivä ${date}`,
    packages: ({ count }) => `${count} kpl`,
    optionsLegend: 'Valitse noutoaika',
    waitingCooler:
      'Tilauksesi odottaa valitsemasi ajan kylmälaukussa etuovellani Järvenpään Loutissa, ja noudat sen itsenäisesti.',
    waitingComposter:
      'Kompostorisi odottaa valitsemasi ajan kylmälaukun paikalla etuovellani Järvenpään Loutissa, ja noudat sen itsenäisesti.',
    waitingComposterAndCooler:
      'Kompostorisi odottaa valitsemasi ajan kylmälaukun vieressä etuovellani Järvenpään Loutissa, ja muut tilaamasi tuotteet ovat kylmälaukussa. Noudat tilauksen itsenäisesti.',
    optionLabel: ({ start, end }) => `klo ${start}-${end}`,
    deadlineHelp: ({ hour }) =>
      `Varaa aika viimeistään noutoa edeltävänä päivänä klo ${hour}. Lähetän tarkat nouto-ohjeet ja osoitteen sähköpostiisi heti varauksen jälkeen.`,
    noOptions: ({ phone, email }) =>
      `Varattavia noutoaikoja ei ole juuri nyt. Lähetä tekstiviesti numeroon ${phone} tai kirjoita osoitteeseen ${email}, niin sovitaan noutoaika yhdessä.`,
    selectRequired: 'Valitse noutoaika ennen varausta.',
    submit: 'Varaa noutoaika',
    submitting: 'Varataan noutoaikaa...',
    bookedHeading: 'Noutoaikasi on varattu',
    readyHeading: 'Tilauksesi on noudettavissa',
    bookedTime: ({ weekday, date, start, end }) =>
      `${weekday} ${date} klo ${start}-${end}`,
    bookedEmailNote:
      'Lähetin tarkat nouto-ohjeet, osoitteen ja kalenterimerkinnän sähköpostiisi.',
    readyNote:
      'Tilauksesi odottaa etuovellani. Nouto-ohjeet ja osoite ovat sähköpostissasi.',
    cancelHelp: ({ phone, whatsappUrl }) =>
      `Jos nouto peruuntuu, ilmoitathan siitä vastaamalla sähköpostiin, WhatsApp-viestillä (${whatsappUrl}) tai tekstiviestillä numeroon ${phone}.`,
    collected: 'Tilauksesi on jo noudettu. Kiitos!',
    manual:
      'Sovin noudosta kanssasi erikseen. Jos sinulla on kysyttävää, vastaa saamaasi sähköpostiin.',
  }),
  invoicePayment: Object.freeze({
    codeLabel: 'Maksukoodi',
    codeHelp: 'Maksukoodi on laskussa ja laskun sähköpostissa.',
    codeInvalid: 'Maksukoodia ei tunnistettu. Tarkista koodi laskusta.',
    continue: 'Jatka',
    checking: 'Haetaan laskua...',
    invoiceLabel: ({ invoiceNumber }) => `Lasku ${invoiceNumber}`,
    amountLabel: 'Maksettava',
    dueDateLabel: 'Eräpäivä',
    pay: 'Maksa nyt MobilePaylla tai kortilla',
    payDetail:
      'Maksu tapahtuu suojatulla maksusivulla, ja laskusi merkitään maksetuksi heti. Apple Pay tai Google Pay voi näkyä tuetulla laitteella.',
    opening: 'Avataan maksusivua...',
    paidHeading: 'Lasku on maksettu',
    paidText: 'Kiitos! Maksusi on vastaanotettu, eikä sinun tarvitse tehdä muuta.',
    confirming: 'Kiitos! Vahvistetaan maksua...',
    confirmSlow:
      'Maksun vahvistus kestää tavallista kauemmin. Jos maksu onnistui, se kirjautuu laskulle automaattisesti, eikä sinun tarvitse maksaa uudelleen.',
    unavailable:
      'Laskua ei voi maksaa verkossa. Voit maksaa sen tilisiirrolla laskun tiedoilla.',
    genericError:
      'Laskun hakeminen epäonnistui. Yritä hetken kuluttua uudelleen tai maksa tilisiirrolla.',
    otherCode: 'Maksa toinen lasku',
    otherLanguage: 'Show this page in English',
    contactHelp: ({ email }) =>
      `Jos tarvitset apua, vastaa laskun sähköpostiin tai kirjoita osoitteeseen ${email}.`,
  }),
  orderValidation: Object.freeze({
    validation: 'Tarkista lomakkeen tiedot ja yritä uudelleen.',
    required_field: 'Täytä kaikki pakolliset kentät ennen lähetystä.',
    field_too_long: 'Jokin lomakkeen kentistä on liian pitkä.',
    invalid_email: 'Sähköpostiosoite ei näytä kelvolliselta.',
    cart_invalid: 'Ostoskoria ei voitu lukea. Päivitä sivu ja yritä uudelleen.',
    cart_empty: 'Ostoskori on tyhjä.',
    payment_acknowledgement_required: 'Valitse maksutapa ennen tilauksen lähettämistä.',
    payment_provider_invalid: 'Valitse maksutapa ennen tilauksen lähettämistä.',
    stripe_disabled: 'Stripe-maksu ei ole tällä hetkellä käytettävissä.',
    stripe_unavailable: 'Stripe-maksua ei voitu käsitellä juuri nyt. Ostoskori säilyi.',
    duplicate_order_mismatch:
      'Ostoskori tai tilaustiedot muuttuivat aiemman maksuyrityksen jälkeen. Tarkista tilaus ja yritä uudelleen.',
    payment_provider_change_forbidden:
      'Maksutapaa ei voi enää vaihtaa tälle tilaukselle.',
    payment_status_not_found: 'Maksun tilaa ei löytynyt.',
    pickup_point_invalid:
      'Valittu Postin noutopaikka täytyy hakea uudelleen ennen tilauksen lähetystä.',
    too_fast:
      'Lomakkeen lähetys tapahtui liian nopeasti. Odota hetki ja yritä uudelleen.',
    invalid_product:
      'Tilauksen tuotetietoja ei voitu varmistaa. Päivitä sivu ja yritä uudelleen.',
    product_unavailable:
      'Valittu pakkauskoko ei ole tällä hetkellä saatavilla. Päivitä sivu ja yritä uudelleen.',
    invalid_shipping_method: 'Valittu toimitustapa ei ole kelvollinen.',
    invalid_postcode: 'Anna suomalainen 5-numeroinen postinumero.',
    invalid_country: 'Toimitusmaa voi olla vain Suomi.',
    invalid_language: 'Kieli ei ole kelvollinen.',
    cart_validation_failed:
      'Tilauksen tuotetietoja ei voitu varmistaa. Päivitä sivu ja yritä uudelleen.',
    unknown_product: 'Ostoskorissa on tuntematon tuote.',
    prepared_bin_requires_worms:
      'Käyttövalmiin matokompostorin voi tilata vain kompostimatojen kanssa.',
    prepared_bin_limit:
      'Jokaista matopakettia kohden voi tilata enintään yhden käyttövalmiin matokompostorin.',
    small_fibre_mix_requires_worms:
      'Kuituseoksen 150 g pakkauksen voi tilata vain matopaketin lisävalintana.',
    worm_package_limit: 'Tilauksessa on liian monta matopakettia.',
    worm_weight_limit: 'Tilauksessa on enemmän matoja kuin tällä hetkellä voi tilata.',
    fibre_mix_limit: 'Tilauksessa on liian monta kuituseosta.',
    invalid_discount_code: 'Alennuskoodi ei ole voimassa.',
    discount_not_applicable: 'Alennuskoodi ei koske ostoskorin tuotteita.',
  }),
});

export default transactionMessages;
