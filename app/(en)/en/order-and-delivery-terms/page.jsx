import classes from '@/app/(fi)/tilausehdot/Tilausehdot.module.css';
import SafeLink from '@/components/SafeLink/SafeLink';
import { formatDate } from '@/lib/i18n/formatters.mjs';
import { getCommerceMessages } from '@/lib/i18n/messages.mjs';
import { createLocalizedPageMetadata } from '@/lib/metadata/createLocalizedPageMetadata.mjs';
import {
  BUSINESS_ADDRESS_LINES,
  BUSINESS_ID,
  BUSINESS_NAME,
  CONTACT_PHONE,
  ORDER_CONTACT_EMAIL,
  ORDER_WHATSAPP_URL,
} from '@/lib/site/contact';
import { createLocalizedPageStructuredData } from '@/lib/structuredData/createLocalizedPageStructuredData.mjs';

const PUBLISHED_AT = '2026-07-17';
const UPDATED_AT = '2026-10-31';
const EFFECTIVE_FROM = '2026-07-17';

const pageMetadata = {
  language: 'en',
  title: 'Order and delivery terms | Lieromaa',
  description:
    'Read Lieromaa’s English terms for ordering, Stripe payments, invoicing, delivery within Finland, cancellation, refunds, returns and defects.',
  canonicalUrl: '/en/order-and-delivery-terms',
};

export function generateMetadata() {
  return createLocalizedPageMetadata(pageMetadata);
}

export default function EnglishOrderTermsPage() {
  const shippingCopy = getCommerceMessages('en').shippingSchedule;
  const structuredData = createLocalizedPageStructuredData({
    ...pageMetadata,
    name: 'Lieromaa order and delivery terms',
    datePublished: PUBLISHED_AT,
    dateModified: UPDATED_AT,
  });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, '\\u003c'),
        }}
      />

      <div className={classes.OrderPolicyPage}>
        <header>
          <h1>Order and delivery terms</h1>
          <p>
            <em>Effective from {formatDate(EFFECTIVE_FROM, 'en')}.</em>
            {UPDATED_AT !== EFFECTIVE_FROM ? (
              <>
                <br />
                <em>Updated: {formatDate(UPDATED_AT, 'en')}</em>
              </>
            ) : null}
          </p>
        </header>

        <div>
          <h2>Delivery within Finland only</h2>
          <p>
            I deliver to addresses and Posti pickup points in Finland. I do not ship
            abroad. Local pickup is available in Järvenpää.
          </p>
        </div>

        <section>
          <h2>General</h2>
          <p>
            Lieromaa is operated by <strong>{BUSINESS_NAME}</strong> (Business ID{' '}
            {BUSINESS_ID}). Sales are exempt from value added tax under Chapter 2, section
            3 of the Finnish Value Added Tax Act because the activity is small in scale. I
            reserve the right to change prices and delivery terms. The terms applicable to
            an order are those presented when the order is placed.
          </p>

          <h2>Seller and customer service details</h2>
          <p>
            Seller: <strong>{BUSINESS_NAME}</strong>
            <br />
            Business ID: <strong>{BUSINESS_ID}</strong>
            <br />
            Address: <strong>{BUSINESS_ADDRESS_LINES.join(', ')}</strong>
            <br />
            Email: <strong>{ORDER_CONTACT_EMAIL}</strong>
            <br />
            Telephone / WhatsApp: <strong>{CONTACT_PHONE}</strong>
          </p>
          <p>
            Please send questions about orders, delivery, returns, complaints and other
            customer-service matters primarily by email to{' '}
            <strong>{ORDER_CONTACT_EMAIL}</strong>.
          </p>

          <h2>Placing an order</h2>
          <p>
            Products are ordered primarily through the order forms on the website. You may
            also place an order by email or instant message.
          </p>
          <p>
            Every order is confirmed manually, normally within 1-2 working days after
            availability has been checked. Holiday or absence notices shown separately on
            the website may postpone processing, confirmation and delivery until after
            that period. The confirmation states the order price, delivery charge and
            products ordered.
          </p>
          <p>
            The delivery methods currently available are shown during checkout. They may
            include collection from a Posti pickup point or parcel locker, Posti home
            delivery at an agreed time, and local pickup in Järvenpää. A pickup-point
            parcel is normally sent to the point selected by the customer, but Posti may
            redirect it elsewhere because of capacity or another operational reason.
          </p>

          <h2>Discount codes</h2>
          <p>
            Only one discount code may be used per order. The code formed from the six
            worms hidden across the Finnish-language pages gives 15% off every eligible 25
            g, 50 g, 75 g or 100 g compost-worm pack in the order. It does not reduce
            delivery charges or the price of a ready-to-use worm bin, compost fibre mix,
            any other product or any add-on.
          </p>

          <h2>Payment</h2>
          <p>
            At checkout you can either pay on Stripe’s secure hosted payment page or
            choose an email invoice. No payment method is selected for you in advance.
          </p>
          <p>
            A Stripe payment is charged when the order is placed. MobilePay and payment
            cards are supported. Apple Pay or Google Pay may appear on Stripe’s page on a
            supported device and browser. Stripe processes the payment as an external
            payment provider; Lieromaa does not receive your card number or other payment
            credentials.
          </p>
          <p>
            For Posti pickup-point and home-delivery orders, I send the invoice after
            handing the order to Posti. For local pickup, I send it after you have
            collected your order. The payment term is 14 days.
          </p>
          <p>
            A reminder may be sent for an unpaid invoice. A debt that remains unpaid may
            be transferred for collection in accordance with applicable law. Statutory
            default interest and lawful reminder and collection costs may be charged. I
            reserve the right not to accept a new order from a customer who has an open or
            overdue debt, or a debt that has been referred for collection.
          </p>

          <h2>Delivery time</h2>
          <p>
            {shippingCopy.mondayOnly} {shippingCopy.worms} {shippingCopy.compostChow} A
            worm or compost-fibre-mix order placed on Sunday or Monday is dispatched on
            Monday of the following week. {shippingCopy.preparedWormBin} A ready-to-use
            worm bin is therefore not dispatched on the next Monday or the Monday after
            that, but on the third Monday following the order date.
          </p>
          <p>The exact delivery schedule is always stated in the confirmation.</p>
          <p>
            If an exceptional volume of orders makes the stated schedule impossible, I
            will contact you personally. We will either agree a later delivery date so
            that the worm population can grow, or cancel the order. A paid Stripe order
            will then be refunded in full to the original payment method.
          </p>
          <p>
            Parcels sent to Posti pickup points normally arrive 1-2 working days after
            dispatch. For home delivery, Posti arranges the delivery time with the
            recipient. Please collect a pickup-point parcel as soon as reasonably possible
            after receiving the arrival notice.
          </p>
          <p>
            If pickup-point search is temporarily unavailable during checkout, you may
            write your preferred Posti pickup location in the message field. The pickup
            point will then be assigned manually while the order is processed. You may
            also leave the pickup point unselected, in which case the parcel is routed
            using the postcode supplied with the order.
          </p>

          <h2>Local pickup in Järvenpää</h2>
          <p>
            The confirmation of a local pickup order states the earliest possible pickup
            date. Closer to the date, I will email you a link to the pickup times
            available for your order, and you book one of them by 20:00 on the day before
            the pickup. After booking, you will receive detailed pickup instructions and
            the address by email.
          </p>
          <p>
            When the order has been packed and is waiting in a foam cooler at my front
            door, I will let you know, and you collect the order yourself during the time
            you booked. If you cannot make the pickup time, please let me know by email,
            WhatsApp or text message. If the order is not collected during the pickup
            time, I will take it back indoors and we will agree on a new time. I may also
            arrange the pickup with you separately, for example because of exceptional
            weather.
          </p>

          <h2>Right to cancel and cancellation instructions</h2>
          <p>
            A consumer generally has a 14-day right to cancel a distance contract under
            the Finnish Consumer Protection Act. The cancellation period begins when the
            goods are received.
          </p>
          <p>
            The compost fibre mix has a longer cancellation period than the law requires:
            30 days from receiving the goods. Otherwise the same terms apply as for other
            products: if the product has been used more than is needed to establish its
            nature, characteristics and functioning, I may deduct the reduction in value
            from the refund.
          </p>
          <p>
            If you wish to notify Lieromaa of a cancellation for a reason other than a
            defect, you may use the{' '}
            <SafeLink href="/en/cancel-order">Cancel order</SafeLink> form in the English
            customer-service area or email <strong>{ORDER_CONTACT_EMAIL}</strong>. An
            automatic email acknowledges receipt of a form submission. The acknowledgement
            only confirms receipt; I will respond separately about any return or payment
            arrangements, depending on the order’s status and contents.
          </p>
          <p>
            An approved cancellation of a paid Stripe order is refunded in full through
            Stripe to the original payment method. Submitting a cancellation notice does
            not trigger an automatic refund; I review the request personally.
          </p>
          <p>
            The right of withdrawal does not apply to live compost worms because they are
            goods that deteriorate rapidly (Finnish Consumer Protection Act, chapter 6,
            section 16). This applies to all worms: dispatched and collected worm orders,
            and the worms in a prepared worm bin. For the bin itself, the compost fibre
            mix and other products, you can withdraw from the order normally, even when
            they were ordered together with worms.
          </p>
          <p>
            If the product has been handled more than necessary to establish its nature
            and characteristics, I may deduct the reduction in value from the refund. The
            customer pays the return costs unless agreed otherwise. Before sending a
            return, contact <strong>{ORDER_CONTACT_EMAIL}</strong> so that the return
            method can be agreed. If you use the cancellation form, you do not need to
            send a separate email; I will contact you after receiving the notice.
          </p>
          <p>
            The cancellation form is not the primary channel for a defect in a product or
            delivery. In that situation, email <strong>{ORDER_CONTACT_EMAIL}</strong>,
            call or WhatsApp <strong>{CONTACT_PHONE}</strong>, or contact me{' '}
            <a href={ORDER_WHATSAPP_URL} target="_blank" rel="noreferrer">
              through WhatsApp
            </a>
            . I will investigate and correct the problem separately.
          </p>
          <p>
            If you exercise the right to cancel by email, include where possible your
            name, order number or another identifier, the products ordered, the order or
            receipt date, and whether you wish to cancel all or part of the order.
          </p>

          <p>
            You can also use the model form below and send it by email to{' '}
            <strong>{ORDER_CONTACT_EMAIL}</strong>. Using the form is not mandatory.
          </p>
          <p>
            <strong>Model withdrawal form</strong>
            <br />
            (complete and return this form only if you wish to withdraw from the contract)
            <br />
            To {BUSINESS_NAME}, {BUSINESS_ADDRESS_LINES.join(', ')}, {ORDER_CONTACT_EMAIL}
            :
            <br />
            I/We (*) hereby give notice that I/We (*) withdraw from my/our (*) contract of
            sale of the following goods (*)/for the provision of the following service
            (*),
            <br />
            Ordered on (*)/received on (*),
            <br />
            Name of consumer(s),
            <br />
            Address of consumer(s),
            <br />
            Signature of consumer(s) (only if this form is notified on paper),
            <br />
            Date
            <br />
            (*) Delete as appropriate.
          </p>

          <h2>Liability for defects</h2>
          <p>
            Products are covered by the statutory liability for defects under the Finnish
            Consumer Protection Act. If a delivered product is defective, damaged or not
            as agreed, contact <strong>{ORDER_CONTACT_EMAIL}</strong> without delay so
            that I can investigate the matter and arrange an appropriate refund,
            correction, replacement delivery or other lawful remedy.
          </p>

          <h2>Disagreements and dispute resolution</h2>
          <p>
            I aim to resolve disagreements directly with the customer first. If a dispute
            concerning a sales contract cannot be resolved through negotiation, a consumer
            may contact Finnish Consumer Advisory Services at{' '}
            <a
              href="https://www.kkv.fi/en/consumer-affairs/consumer-advisory-services/"
              target="_blank"
              rel="noreferrer"
            >
              kkv.fi/en/consumer-affairs/consumer-advisory-services
            </a>{' '}
            and, where necessary, refer the matter to the Finnish Consumer Disputes Board
            at{' '}
            <a href="https://www.kuluttajariita.fi/en/" target="_blank" rel="noreferrer">
              kuluttajariita.fi/en
            </a>
            .
          </p>
        </section>
      </div>
    </>
  );
}

export { EFFECTIVE_FROM, PUBLISHED_AT, UPDATED_AT };
