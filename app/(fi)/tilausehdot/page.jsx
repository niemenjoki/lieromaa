import SafeLink from '@/components/SafeLink/SafeLink';
import {
  COMPOST_CHOW_SHIPPING_SCHEDULE_TEXT,
  MONDAY_ONLY_SHIPPING_NOTE,
  PREPARED_WORM_BIN_SHIPPING_SCHEDULE_TEXT,
  WORMS_SHIPPING_SCHEDULE_TEXT,
} from '@/lib/commerce/shippingSchedule.mjs';
import { formatFinnishDate } from '@/lib/dates/formatFinnishDate';
import {
  BUSINESS_ADDRESS_LINES,
  BUSINESS_ID,
  BUSINESS_NAME,
  CONTACT_PHONE,
  ORDER_CONTACT_EMAIL,
  ORDER_WHATSAPP_URL,
} from '@/lib/site/contact';

import classes from './Tilausehdot.module.css';
import { effectiveFrom, updatedAt } from './pageMetadata';
import structuredData from './structuredData.js';

export { default as generateMetadata } from './generateMetadata';

export default function OrderPolicyPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, '\\u003c'),
        }}
      />

      <div className={classes.OrderPolicyPage}>
        <h1>Tilaus- ja toimitusehdot</h1>
        <p>
          <em>Voimassa {formatFinnishDate(effectiveFrom, 'numeric')} alkaen.</em>
          {updatedAt && updatedAt !== effectiveFrom ? (
            <>
              <br />
              <em>Päivitetty: {formatFinnishDate(updatedAt)}</em>
            </>
          ) : null}
        </p>

        <h2>Yleistä</h2>
        <p>
          Lieromaan toimintaa harjoittaa <strong>{BUSINESS_NAME}</strong> (Y-tunnus:{' '}
          {BUSINESS_ID}). Myynti on arvonlisäverotonta arvonlisäverolain 3 §:n nojalla
          (vähäinen toiminta). Pidätän oikeuden hintojen ja toimitusehtojen muutoksiin.
        </p>

        <h2>Myyjän tiedot ja asiakaspalvelu</h2>
        <p>
          Myyjä: <strong>{BUSINESS_NAME}</strong>
          <br />
          Y-tunnus: <strong>{BUSINESS_ID}</strong>
          <br />
          Osoite: <strong>{BUSINESS_ADDRESS_LINES.join(', ')}</strong>
          <br />
          Sähköposti: <strong>{ORDER_CONTACT_EMAIL}</strong>
          <br />
          Puhelin / WhatsApp: <strong>{CONTACT_PHONE}</strong>
        </p>
        <p>
          Kaikki tilauksiin, toimituksiin, palautuksiin, reklamaatioihin ja muihin
          asiakaspalveluasioihin liittyvät yhteydenotot pyydetään ensisijaisesti
          sähköpostitse osoitteeseen <strong>{ORDER_CONTACT_EMAIL}</strong>.
        </p>

        <h2>Tilaaminen</h2>
        <p>
          Tuotteet tilataan ensisijaisesti sivuston tilauslomakkeilla. Tilauksen voi tehdä
          myös sähköpostitse tai pikaviestinten avulla.{' '}
        </p>
        <p>
          Kaikki tilaukset vahvistetaan manuaalisesti erikseen normaalisti 1-2 arkipäivän
          kuluessa, kun tuotteen saatavuus on tarkistettu. Sivustolla erikseen ilmoitetut
          loma- ja poissaoloajat voivat siirtää tilausten käsittelyn, vahvistuksen ja
          toimituksen loman jälkeiseen käsittelyyn. Vahvistuksessa ilmoitetaan tilauksen
          hinta, toimituskulut sekä tilatut tuotteet.
        </p>
        <p>
          Saatavilla olevat toimitustavat näkyvät aina kyseisen tuotteen kassalla.
          Käytössä voivat olla nouto Postista tai automaatista, Postin kotiinkuljetus
          sovittuna aikana tai nouto Järvenpäästä. Postista tai automaatista noudettava
          lähetys toimitetaan lähtökohtaisesti asiakkaan valitsemaan noutopaikkaan, mutta
          Posti voi kapasiteettisyistä ohjata sen muualle.
        </p>

        <h2>Alennuskoodit</h2>
        <p>
          Tilauksessa voi käyttää vain yhtä alennuskoodia. Sivustolle ajoittain piilotettu
          koodi antaa 15 prosentin alennuksen jokaisesta tilaukseen sisältyvästä 25, 50,
          75 tai 100 gramman kompostimatopakkauksesta. Alennus ei koske toimituskuluja,
          käyttövalmista matokompostoria, kuituseosta eikä muita tuotteita tai
          lisävalintoja.
        </p>

        <h2>Maksutavat</h2>
        <p>
          Kassalla voi valita joko verkkomaksun Stripen suojatulla maksusivulla tai
          sähköpostilaskun.
        </p>
        <p>
          Stripe-maksu veloitetaan tilausta tehtäessä. Maksutapoina ovat MobilePay ja
          maksukortit. Apple Pay tai Google Pay voi olla käytettävissä Stripen
          maksusivulla tuetulla laitteella ja selaimella. Stripe käsittelee maksun
          ulkoisena maksupalveluntarjoajana. Lieromaa ei käsittele eikä saa tietoonsa
          kortin koko numeroa tai kortin turvakoodia.
        </p>
        <p>
          Lähetän laskun sähköpostitse, kun tilaus on luovutettu Postille tai kun olet
          noutanut tilauksen. Maksuaika on 14 vuorokautta. Laskun voi maksaa normaalisti
          verkkopankissa tai mobiilipankissa.
        </p>
        <p>
          Maksamattomasta laskusta voidaan lähettää maksumuistutus, ja edelleen maksamatta
          oleva saatava voidaan siirtää perintään voimassa olevan lainsäädännön
          mukaisesti. Erääntyneelle saatavalle voidaan periä korkolain mukainen
          viivästyskorko sekä lainmukaiset muistutus- ja perintäkulut. Pidätän oikeuden
          olla hyväksymättä uusia tilauksia asiakkaalta, jolla on avoimia, erääntyneitä
          tai perintään siirrettyjä saatavia.
        </p>

        <h2>Toimitusaika</h2>
        <p>
          {MONDAY_ONLY_SHIPPING_NOTE} {WORMS_SHIPPING_SCHEDULE_TEXT}{' '}
          {COMPOST_CHOW_SHIPPING_SCHEDULE_TEXT} Sunnuntaina tai maanantaina tehty mato-
          tai kuituseostilaus siirtyy seuraavan viikon maanantailähetykseen.{' '}
          {PREPARED_WORM_BIN_SHIPPING_SCHEDULE_TEXT} Käyttövalmista matokompostoria ei
          siis postiteta seuraavana eikä sitä seuraavana maanantaina, vaan vasta
          kolmantena tilaushetkeä seuraavana maanantaina.
        </p>
        <p>Tarkempi toimitusaika ilmoitetaan aina tilausvahvistuksessa.</p>
        <p>
          Jos poikkeuksellinen tilausmäärä tekee ilmoitetusta toimitusajasta mahdottoman,
          otan asiakkaaseen henkilökohtaisesti yhteyttä. Sovimme joko myöhemmästä
          toimituksesta, jotta matoja ehtii lisääntyä riittävästi, tai tilauksen
          peruuttamisesta. Maksettu Stripe-tilaus hyvitetään tällöin kokonaan
          alkuperäiselle maksutavalle.
        </p>
        <p>
          Lähetykset Postin noutopaikkaan saapuvat tavallisesti 1-2 arkipäivässä
          postituksesta. Kotiinkuljetuksissa Posti sopii jakeluajan vastaanottajan kanssa.
          Lähetys kannattaa hakea noutopaikasta mahdollisimman pian saapumisilmoituksen
          jälkeen.
        </p>
        <p>
          Jos noutopistehaku ei ole kassalla hetkellisesti käytettävissä, asiakkaan tulee
          halutessaan kirjoittaa toivottu Postin noutopaikka viestikenttään. Tällöin
          noutopaikka asetetaan manuaalisesti tilauksen käsittelyn yhteydessä. Noutopaikan
          voi jättää myös valitsematta, jolloin lähetys ohjataan ilmoitetun postinumeron
          perusteella.
        </p>

        <h2>Nouto Järvenpäästä</h2>
        <p>
          Noudettavan tilauksen vahvistuksessa kerron aikaisimman mahdollisen noutopäivän.
          Lähempänä noutopäivää lähetän asiakkaalle sähköpostitse linkin tilaukselle
          sopiviin noutoaikoihin, ja asiakas varaa niistä yhden viimeistään noutoa
          edeltävänä päivänä klo 20. Varauksen jälkeen asiakas saa sähköpostiin tarkat
          nouto-ohjeet ja osoitteen.
        </p>
        <p>
          Kun tilaus on pakattu ja odottaa etuovellani kylmälaukussa, ilmoitan siitä
          asiakkaalle, ja asiakas noutaa tilauksen itse varaamansa noutoajan aikana. Jos
          nouto peruuntuu, asiakas ilmoittaa siitä sähköpostilla, WhatsApp-viestillä tai
          tekstiviestillä. Jos tilausta ei noudeta noutoajan aikana, otan sen takaisin
          sisälle ja sovimme uuden ajan. Voin myös sopia noudosta asiakkaan kanssa
          erikseen, esimerkiksi poikkeuksellisen sään vuoksi.
        </p>

        <h2>Peruuttamisoikeus ja peruuttamisohje</h2>
        <p>
          Kuluttaja-asiakkaalla on lähtökohtaisesti kuluttajansuojalain mukainen 14 päivän
          peruuttamisoikeus etämyynnissä. Peruuttamisaika alkaa tavaran
          vastaanottamisesta.
        </p>
        <p>
          Kuituseoksen peruuttamisaika on lakisääteistä pidempi, 30 päivää tavaran
          vastaanottamisesta. Muuten kuituseoksen peruuttamiseen sovelletaan samoja ehtoja
          kuin muihin tuotteisiin: jos tuotetta on käytetty enemmän kuin sen laadun ja
          ominaisuuksien toteamiseksi on tarpeen, voin vähentää hyvityksestä arvon
          alenemista vastaavan summan.
        </p>
        <p>
          Jos haluat tehdä peruuttamisilmoituksen muusta syystä kuin tuotteen virheen
          vuoksi, voit käyttää verkkolomaketta sivulla{' '}
          <SafeLink href="/peruuta-tilaus">peruuta tilaus</SafeLink>. Ilmoituksen voi
          tehdä myös sähköpostitse osoitteeseen <strong>{ORDER_CONTACT_EMAIL}</strong>.
          Verkkolomakkeen lähettämisestä lähetetään automaattinen vahvistus sähköpostitse.
          Vahvistus koskee ilmoituksen vastaanottamista; vastaan erikseen mahdollisista
          palautus- ja maksujärjestelyistä tilauksen tilanteen ja sisällön mukaan.
        </p>
        <p>
          Hyväksytyn, maksetun Stripe-tilauksen peruutuksen hyvitys tehdään kokonaan
          Stripen kautta alkuperäiselle maksutavalle. Peruuttamisilmoitus ei itsessään
          käynnistä automaattista hyvitystä, vaan käsittelen pyynnön henkilökohtaisesti.
        </p>
        <p>
          Peruuttamisoikeus ei koske eläviä kompostimatoja, koska ne ovat nopeasti
          pilaantuvaa tavaraa (kuluttajansuojalain 6 luvun 16 §). Poikkeus koskee kaikkia
          matoja: postitettuja ja noudettuja matotilauksia sekä käyttövalmiin
          matokompostorin matoja. Kompostoriastian, kuituseoksen ja muiden tuotteiden
          osalta tilauksen voi peruuttaa normaalisti, vaikka ne olisi tilattu samassa
          tilauksessa matojen kanssa.
        </p>
        <p>
          Jos tuotetta on käsitelty enemmän kuin sen laadun ja ominaisuuksien toteamiseksi
          on tarpeen, voin vähentää hyvityksestä arvon alenemista vastaavan summan.
          Asiakas vastaa palautuskuluista, ellei toisin sovita. Ennen palautuksen
          lähettämistä pyydän ottamaan yhteyttä sähköpostitse osoitteeseen{' '}
          <strong>{ORDER_CONTACT_EMAIL}</strong>, jotta palautustavasta voidaan sopia. Jos
          peruutat tilauksesi peruutuslomakkeella, sähköpostia ei tarvitse lähettää, vaan
          olen sinuun yhteydessä saatuani peruutusilmoituksen.
        </p>
        <p>
          Jos tuotteessa tai toimituksessa on virhe, peruuttamisilmoituksen lomake ei ole
          oikea ensisijainen kanava. Ota silloin yhteyttä sähköpostitse osoitteeseen{' '}
          <strong>{ORDER_CONTACT_EMAIL}</strong>, puhelimitse tai WhatsAppilla numeroon{' '}
          <strong>{CONTACT_PHONE}</strong> tai{' '}
          <a href={ORDER_WHATSAPP_URL} target="_blank" rel="noreferrer">
            WhatsAppin kautta.
          </a>{' '}
          Selvitetään ja korjataan virhe erikseen.
        </p>
        <p>
          Jos haluat käyttää peruuttamisoikeuttasi sähköpostitse, kerro viestissäsi
          mahdollisuuksien mukaan nimesi, tilausnumero tai muu tunnistetieto, tilaamasi
          tuotteet, tilauspäivä tai vastaanottopäivä sekä tieto siitä, haluatko peruuttaa
          kaupan kokonaan vai osittain.
        </p>

        <p>
          Voit myös käyttää alla olevaa mallilomaketta ja lähettää sen sähköpostitse
          osoitteeseen <strong>{ORDER_CONTACT_EMAIL}</strong>. Lomakkeen käyttö ei ole
          pakollista.
        </p>
        <p>
          <strong>Peruuttamislomakkeen malli</strong>
          <br />
          (täyttäkää ja palauttakaa tämä lomake vain siinä tapauksessa, että haluatte
          peruuttaa sopimuksen)
          <br />
          Vastaanottaja: {BUSINESS_NAME}, {BUSINESS_ADDRESS_LINES.join(', ')},{' '}
          {ORDER_CONTACT_EMAIL}
          <br />
          Ilmoitan/Ilmoitamme (*), että haluan/haluamme (*) peruuttaa tekemäni/tekemämme
          (*) sopimuksen, joka koskee seuraavien tavaroiden toimittamista (*) / seuraavan
          palvelun suorittamista (*):
          <br />
          Tilauspäivä (*)/Vastaanottopäivä (*)
          <br />
          Kuluttajan nimi (*) / Kuluttajien nimet (*)
          <br />
          Kuluttajan osoite (*) / Kuluttajien osoitteet (*)
          <br />
          Kuluttajan allekirjoitus (*) / Kuluttajien allekirjoitukset (*) (vain jos lomake
          täytetään paperimuodossa)
          <br />
          Päiväys
          <br />
          (*) Tarpeeton yliviivataan.
        </p>

        <h2>Virhevastuu</h2>
        <p>
          Tuotteilla on kuluttajansuojalain mukainen virhevastuu. Jos toimitettu tuote on
          virheellinen, vaurioitunut tai ei vastaa sovittua, ota yhteyttä viipymättä
          sähköpostitse osoitteeseen <strong>{ORDER_CONTACT_EMAIL}</strong>, jotta asia
          voidaan selvittää ja sopia tilanteeseen sopivasta hyvityksestä, korjauksesta,
          uudesta toimituksesta tai muusta lainmukaisesta toimenpiteestä.
        </p>

        <h2>Erimielisyydet ja riidanratkaisu</h2>
        <p>
          Pyrin ratkaisemaan mahdolliset erimielisyydet ensisijaisesti suoraan asiakkaan
          kanssa. Jos kauppasopimusta koskevaa erimielisyyttä ei saada ratkaistua
          neuvottelemalla, kuluttaja voi ottaa yhteyttä kuluttajaneuvontaan (
          <a
            href="https://www.kkv.fi/kuluttaja-asiat/kuluttajaneuvonta/"
            target="_blank"
            rel="noreferrer"
          >
            kkv.fi/kuluttajaneuvonta
          </a>
          ) ja tarvittaessa saattaa asian kuluttajariitalautakunnan käsiteltäväksi (
          <a href="https://www.kuluttajariita.fi" target="_blank" rel="noreferrer">
            kuluttajariita.fi
          </a>
          ).
        </p>
      </div>
    </>
  );
}
