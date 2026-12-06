import { useContent, str } from '../content/store';
import { useTitle } from '../lib/useTitle';
import { APP_CHECK_ENABLED } from '../lib/firebase';

export default function Legal() {
  useTitle('Privacy, terms and cookies');
  const legal = useContent('legal');
  const site = useContent('site');
  const reg = useContent('registration');
  const officer = str(legal, 'informationOfficer') || 'the Tiro Mpane Foundation, using the contact details on our Contact page';
  const email = str(site, 'email');

  return (
    <section className="container-page py-12 md:py-16">
      <div className="max-w-3xl mx-auto">
        <h1 className="page-title">Privacy, terms and cookies</h1>
        <p className="num text-ink-soft mt-4">Last updated: {str(legal, 'updated')}</p>
        <nav className="mt-8 even-row sm-natural" aria-label="Sections">
          <a href="#privacy" className="btn btn-outline btn-sm">Privacy policy</a>
          <a href="#terms" className="btn btn-outline btn-sm">Terms of use</a>
          <a href="#cookies" className="btn btn-outline btn-sm">Cookies</a>
        </nav>

        <article id="privacy" className="panel mt-10 prose-tmf scroll-mt-28">
          <h2 className="h3-lg mb-4">Privacy policy</h2>
          <p>This website is run by the Tiro Mpane Foundation for the Tiro Mpane Foundation National Choral Eisteddfod (TMF-NCE). We respect your privacy and handle personal information in line with the Protection of Personal Information Act (POPIA).</p>
          <h3 className="h4 mt-6 mb-2">What we collect</h3>
          <ul>
            <li>Account details: your name, email address and, if you give it, your cellphone number. If you sign in with Google, we receive your name and email address from Google.</li>
            <li>Registration details: choir name, category, province or country, town, organisation, number of choristers, and the names, phone numbers and email addresses of the conductor and contact person.</li>
            <li>Proof of payment: the file you upload to show that the registration fee was paid.</li>
            <li>Prize banking details, if you add them: the account holder, bank, account number, branch code and account type used to pay out prize money. Only the choir (as described below) and the Foundation's administrators can see them.</li>
            <li>Messages: what you send through the contact form, with your name, email and optional phone number.</li>
          </ul>
          <h3 className="h4 mt-6 mb-2">Why we use it</h3>
          <p>To create and manage your account, to process and verify choir registrations, to pay out prize money, to contact you about your registration and the Eisteddfod, and to answer your messages. We do not sell your information or use it for advertising.</p>
          <h3 className="h4 mt-6 mb-2">Who can see it</h3>
          <p>A registration, its proof of payment and its prize banking details can be seen and managed from the account that created it and from any account whose confirmed email address is the conductor's or contact person's email on that registration, so a conductor can use the choir's account or their own. Apart from them, only the Foundation's authorised staff can see them. Staff access is limited by role: for example, only registration staff and administrators can open proof-of-payment files. The music sheets, news, photos and sponsors on this site are public.</p>
          <h3 className="h4 mt-6 mb-2">Where it is stored</h3>
          <p>The site uses Google Firebase to store accounts, registrations, files and messages. Google may store this data on servers outside South Africa, under its own security and data-protection commitments. Photos published on the site (events, gallery, news, sponsors and page photos) are stored and served by Cloudinary, which may also store them outside South Africa. Proof-of-payment files are not sent to Cloudinary. All traffic to and from the site is encrypted (HTTPS).</p>
          <h3 className="h4 mt-6 mb-2">How long we keep it</h3>
          <p>We keep registration and payment records for as long as we need them to run the Eisteddfod and as the law requires for financial records. Contact messages are deleted when they are no longer needed. You can ask us to delete your account at any time, unless we must keep a record by law.</p>
          <h3 className="h4 mt-6 mb-2">Your rights</h3>
          <p>You may ask to see, correct or delete your personal information, or object to how we use it. Contact {officer}{email ? <> at <a href={`mailto:${email}`} className="underline">{email}</a></> : null}. You may also complain to the Information Regulator of South Africa (inforegulator.org.za).</p>
          <h3 className="h4 mt-6 mb-2">Children</h3>
          <p>Registrations are made by adults (conductors, teachers or choir managers) on behalf of a choir. We do not ask for choristers' personal details on this website.</p>
        </article>

        <article id="terms" className="panel mt-6 prose-tmf scroll-mt-28">
          <h2 className="h3-lg mb-4">Terms of use</h2>
          <p>By using this website or registering a choir you agree to these terms and to the Eisteddfod's rules and regulations, which take precedence for anything about the competition itself.</p>
          <ul>
            <li>You must give true and complete information when you register, and keep your account password private.</li>
            <li>The registration fee is <span className="num">{str(reg, 'fee')}</span> per choir and is non-refundable. A registration is complete only once the Foundation has verified your proof of payment. Uploading a proof of payment that is false is grounds for disqualification.</li>
            <li>The Foundation may correct, decline or cancel a registration that breaks the rules, for example a wrong category or a missed deadline.</li>
            <li>Music sheets are provided only for choirs preparing for the Eisteddfod. They remain the property of their composers, arrangers and publishers. Do not sell or republish them.</li>
            <li>Photos, text and the logo on this site belong to the Tiro Mpane Foundation or are used with permission.</li>
            <li>We work hard to keep the site accurate and available, but we cannot promise it will always be error-free or online. Dates and venues may change; the latest news on this site and the official rules apply.</li>
          </ul>
        </article>

        <article id="cookies" className="panel mt-6 prose-tmf scroll-mt-28">
          <h2 className="h3-lg mb-4">Cookies and storage</h2>
          <p>This site does not use advertising or tracking cookies, and it does not run analytics.</p>
          <ul>
            <li>When you sign in, your browser stores a sign-in token (in local storage and IndexedDB) so you stay signed in. Signing out removes it.</li>
            <li>The site keeps a copy of public content in your browser so pages load quickly.</li>
            {APP_CHECK_ENABLED && <li>To block automated abuse, the site uses Google reCAPTCHA, which may set Google cookies. Google's privacy policy applies to it.</li>}
          </ul>
          <p>These are needed for the site to work, so there is nothing to switch off. You can clear them at any time in your browser settings.</p>
        </article>
      </div>
    </section>
  );
}
