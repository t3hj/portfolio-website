function escapeHTML(value) { return String(value).replace(/[&<>"']/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character])); }
// Escaping stops markup, not reordering: a bidi override or
// zero-width mark in a field printed the generated portfolio in an
// order its author never wrote. The marks go, as in the other demos.
const INVISIBLE = /[\u0000-\u001f\u007f-\u009f\u00ad\u034f\u061c\u180e\u200b-\u200f\u2028\u2029\u202a-\u202e\u2060-\u206f\ufe00-\ufe0f\ufeff\ufff9-\ufffb\u{e0001}\u{e0020}-\u{e007f}\u{e0100}-\u{e01ef}]/gu;
// Line breaks and tabs are spacing, not marks: removing them
// outright joined a two-line summary into one word.
function plainText(value) { return String(value).replace(/[\t\r\n\f\v\u2028\u2029]+/g, ' ').replace(INVISIBLE, ''); }
// A profile link's query and fragment never ride into the generated
// portfolio: ?trk= tracking and #access_token= tokens printed beside
// the name in a PDF meant to be sent to employers.
function safeURL(value, host, subdomains) { try { const raw = String(value).trim(); const url = new URL(raw); /* A regional LinkedIn address (uk.linkedin.com) is the same
profile wearing its country code; dropping it silently left the
generated portfolio with no LinkedIn line at all. GitHub gets no
such allowance: a subdomain there is a different service. */
const hostOk = !host || url.hostname === host || url.hostname === 'www.' + host || (subdomains && url.hostname.endsWith('.' + host) && !url.hostname.slice(0, -host.length - 1).includes('.')); const decoded = decodeURIComponent(raw); /* The path can carry the credential the query was stripped
of: a token segment, the same segment behind an encoded
slash, or a matrix parameter printed beside the name. A
segment that merely contains the word is a plain path. */
const credentialName = (name) => { /* The plural is the same credential: tokens, passwords, backup codes and vouchers printed beside the singular spellings below. */ const folded = name.toLowerCase().replace(/[^a-z0-9]/g, '').replace(/s$/, ''); return ['token', 'accesstoken', 'authtoken', 'apikey', 'secret', 'password', 'credential', 'signature', 'privatekey', 'session', 'sessionid', 'auth', 'bearer', 'otp', 'jwt', 'passcode', 'pin', 'nonce', 'sid', 'csrf', 'xsrf', 'authcode', 'accesscode', 'secretkey', 'reset', 'pwd', 'securitycode', 'verificationcode', 'logincode', 'recoverycode', 'backupcode', 'totp', 'mfa', '2fa', 'authenticator', 'magiclink', 'passwordreset', 'recovery', 'backup', 'magic', 'signin', 'loginlink', 'resetlink', 'verification', 'emailcode', 'smscode', 'authenticatorcode', 'totpcode', '2facode', 'onetimecode', 'authkey', 'masterkey', 'recoverykey', 'passphrase', /* An otp, pin, reset, mfa, activation, door, gate, alarm or entry code, a seed, recovery or backup phrase or mnemonic, an activation, licence, license, product, ssh or encryption key, or a sign-in link is the same credential again. */ 'otpcode', 'pincode', 'resetcode', 'mfacode', 'activationcode', 'doorcode', 'gatecode', 'alarmcode', 'entrycode', 'seedphrase', 'recoveryphrase', 'backupphrase', 'mnemonic', 'activationkey', 'licencekey', 'licensekey', 'productkey', 'sshkey', 'encryptionkey', 'signinlink', /* A security, backup, hardware or network key, a passkey, a lock, safe, garage, keypad, combination or wifi code, or a verification, one-time, entry, door, alarm or gate pin is the same credential again. */ 'securitykey', 'passkey', 'lockcode', 'safecode', 'garagecode', 'keypadcode', 'combinationcode', 'wificode', 'backupkey', 'hardwarekey', 'networkkey', 'verificationpin', 'onetimepin', 'entrypin', 'doorpin', 'alarmpin', 'gatepin', /* A spendable code is money in the same segment: an invite, referral, gift, promo, discount, coupon or reward code, a gift card or voucher, or the collection, locker or pickup code that opens the locker printed beside the name, as did a signing key beside the encryption key. */ 'invitecode', 'referralcode', 'giftcode', 'promocode', 'discountcode', 'couponcode', 'rewardcode', 'giftcard', 'voucher', 'evoucher', 'collectioncode', 'lockercode', 'pickupcode', 'signingkey', /* A spendable code named without the word code — an invite, referral, coupon or promo — is the same money, as is the code that opens a lock named an unlock, entry, door or key code, a safe combination or a combination, the key named an authenticator, PGP, GPG or subscription key, and a booking, reservation or ticket code. */ 'invite', 'referral', 'coupon', 'promo', 'unlockcode', 'entrykey', 'doorkey', 'keycode', 'safecombination', 'combination', 'authenticatorkey', 'pgpkey', 'gpgkey', 'subscriptionkey', 'bookingcode', 'reservationcode', 'ticketcode', /* The pin and key spellings of the same lock value, and the reference itself named an order, receipt, invoice, booking, reservation, ticket, confirmation, transaction, tracking, parcel, shipment, consignment, waybill or reference segment, an invitation, a gift certificate, store credit, a credit note or a bare discount, printed beside the name beside the code spellings above. */ 'unlockpin', 'lockpin', 'safepin', 'garagepin', 'keypadpin', 'combinationpin', 'wifipin', 'masterpin', 'securitypin', 'cardpin', 'lockkey', 'safekey', 'garagekey', 'keypadkey', 'wifikey', 'unlockkey', 'combinationkey', 'order', 'receipt', 'invoice', 'booking', 'reservation', 'ticket', 'confirmation', 'transaction', 'tracking', 'parcel', 'shipment', 'consignment', 'waybill', 'reference', 'invitation', 'giftcertificate', 'storecredit', 'creditnote', 'discount', /* A cookie is a session wearing its other name, and a CVV, card number, sort code, IBAN, passport, gift-card pin, client or user id and code verifier are the same private value in a segment beside the token already refused. */ 'cookie', 'sessioncookie', 'authcookie', 'logincookie', 'setcookie', 'phpsessid', 'connectsid', 'cvv', 'cvc', 'cardnumber', 'sortcode', 'iban', 'passport', 'giftcardpin', 'clientid', 'userid', 'customerid', 'accountid', 'memberid', 'codeverifier'].includes(folded) || ['token', 'secret', 'apikey', 'password', 'accesskey', 'sessionid', 'secretkey', 'sessionkey', 'cookie'].some((suffix) => folded.endsWith(suffix)); };
const segments = url.pathname.split('/').filter(Boolean).flatMap((segment) => { try { return decodeURIComponent(segment).split('/'); } catch { return [segment]; } }).filter(Boolean);
const pathCredential = segments.some((segment, i) => { const [head, ...matrix] = segment.split(';'); if (matrix.some((part) => part.includes('=') && credentialName(part.split('=')[0]))) return true; if (head.includes('=') && credentialName(head.split('=')[0])) return true; const glued = /^([A-Za-z][A-Za-z0-9_-]*)([:\-._~])(.+)$/.exec(head); if (glued && credentialName(glued[1]) && (glued[2] === ':' || /\d/.test(glued[3]))) return true; return credentialName(head) && i < segments.length - 1; }); /* https on the standard port only: an http or :8443 profile
link printed in a PDF for employers is a downgrade or a
different service wearing the right host name. */
if(!(url.protocol === 'https:' && !url.port && !url.username && !url.password && hostOk && !pathCredential && plainText(decoded) === decoded)) return ''; url.search = ''; url.hash = ''; return escapeHTML(url.href); } catch { return ''; } }
/* A field is a line or a short paragraph, not a document: an
unbounded paste filled the generated portfolio (and its PDF)
whole, beside every other field. */
const capField = (value) => [...value].slice(0, 1000).join('');
function cleanField(id) { return escapeHTML(capField(plainText(document.getElementById(id).value).trim())); }
let portfolioGeneration = 0;
// The generated preview is a snapshot of the form at Generate time.
// Editing anything afterwards left Download exporting the old
// portfolio beside the new entries, so the preview retires.
function retirePortfolio() { portfolioGeneration += 1; document.getElementById('portfolioDisplay').classList.add('hidden'); }
document.addEventListener('input', retirePortfolio);
document.addEventListener('change', retirePortfolio);
document.getElementById('addExperience').addEventListener('click', function() {
    retirePortfolio();
    const experienceList = document.getElementById('experienceList');
    const newExperience = document.createElement('div');
    newExperience.innerHTML = `
        <input type="text" aria-label="Job title" placeholder="Job Title (e.g., Junior Accountant)">
        <input type="text" aria-label="Company" placeholder="Company (e.g., ABC Company, Marseilles, France)">
        <input type="text" aria-label="Duration" placeholder="Duration (e.g., Jan 2017 – Sept 2019)">
        <textarea aria-label="Description" placeholder="Description"></textarea>
    `;
    experienceList.appendChild(newExperience);
});

document.getElementById('addEducation').addEventListener('click', function() {
    retirePortfolio();
    const educationList = document.getElementById('educationList');
    const newEducation = document.createElement('div');
    newEducation.innerHTML = `
        <input type="text" aria-label="Degree" placeholder="Degree (e.g., Degree in Accounting and Finance)">
        <input type="text" aria-label="Institution" placeholder="Institution (e.g., University of Bordeaux, France)">
        <input type="text" aria-label="Year" placeholder="Year (e.g., Sept 2014 – June 2017)">
    `;
    educationList.appendChild(newEducation);
});

document.getElementById('generatePortfolio').addEventListener('click', function() {
    const generation = ++portfolioGeneration;
    const profileImageInput = document.getElementById('profileImage');
    const profileImage = profileImageInput.files[0];
    const name = cleanField('name');
    const plainName = capField(plainText(document.getElementById('name').value).trim());
    const role = cleanField('role');
    const phone = cleanField('phone');
    const email = cleanField('email');
    const address = cleanField('address');
    const linkedin = safeURL(document.getElementById('linkedin').value, 'linkedin.com', true);
    const github = safeURL(document.getElementById('github').value, 'github.com');
    const languages = cleanField('languages');
    const hobbies = cleanField('hobbies');
    const summary = cleanField('summary');
    const certificates = cleanField('certificates');

    const entryBox = (values, labels) => {
        const filled = values.map(value => capField(plainText(value).trim()));
        if (!filled.some(Boolean)) return '';
        const [title, ...rest] = filled;
        return `<div class="box">${title ? `<h3>${escapeHTML(title)}</h3>` : ''}${rest.map((value, i) => value ? `<p>${labels[i] ? `<strong>${labels[i]}:</strong> ` : ''}${escapeHTML(value)}</p>` : '').join('')}</div>`;
    };
    const experienceList = Array.from(document.getElementById('experienceList').children)
        .map(exp => entryBox(Array.from(exp.children).map(child => child.value), ['Company', 'Duration', '']))
        .join('');

    const educationList = Array.from(document.getElementById('educationList').children)
        .map(edu => entryBox(Array.from(edu.children).map(child => child.value), ['Institution', 'Year']))
        .join('');

    // Raster only: an SVG is a document, not a photo, and it rode
    // into the generated portfolio (and its PDF) as one.
    if (profileImage && (!['image/png', 'image/jpeg', 'image/webp', 'image/gif'].includes(profileImage.type) || profileImage.size > 5 * 1024 * 1024)) {
        alert('Choose a PNG, JPEG, WebP or GIF image smaller than 5 MB.');
        return;
    }
    const reader = new FileReader();
    reader.onerror = function() { alert('That profile image could not be read, so nothing was generated. Try another image, or remove it.'); };
    reader.onload = function(e) {
        // A slower first read must not overwrite a newer generate,
        // and the name is the one captured with the other fields,
        // not whatever the box holds when the image finishes.
        if (generation !== portfolioGeneration) return;
        const portfolioContent = `
            <div class="box personal-info">
                <div>
                    <h3 style="background-color: #007bff; color: #fff; padding: 5px;">Personal Information</h3>
                    ${role ? `<p><strong>Role:</strong> ${role}</p>` : ''}
                    ${phone ? `<p><strong>Phone:</strong> ${phone}</p>` : ''}
                    ${email ? `<p><strong>Email:</strong> ${email}</p>` : ''}
                    ${address ? `<p><strong>Address:</strong> ${address}</p>` : ''}
                    <div class="social-media-box" ${linkedin || github ? '' : 'hidden'}>
                        <h3>Social Media</h3>
                        ${linkedin ? `<p><strong>LinkedIn:</strong> <a href="${linkedin}" target="_blank" rel="noreferrer">${linkedin}</a></p>` : ''}
                        ${github ? `<p><strong>GitHub:</strong> <a href="${github}" target="_blank" rel="noreferrer">${github}</a></p>` : ''}
                    </div>
                </div>
                <img id="portfolioImage" src="${e.target.result}" alt="Profile Image" style="max-width: 150px; ${profileImage ? '' : 'display:none;'}">
            </div>
            ${summary ? `<div class="box">
                <h3>Profile Summary</h3>
                <p>${summary}</p>
            </div>` : ''}
            ${experienceList ? `<div class="box">
                <h3>Professional Experience</h3>
                ${experienceList}
            </div>` : ''}
            ${educationList ? `<div class="box">
                <h3>Education</h3>
                ${educationList}
            </div>` : ''}
            ${(languages || hobbies) ? `<div class="box">
                <h3>Skills & Interests</h3>
                ${languages ? `<p><strong>Languages:</strong> ${languages}</p>` : ''}
                ${hobbies ? `<p><strong>Hobbies:</strong> ${hobbies}</p>` : ''}
            </div>` : ''}
            ${certificates ? `<div class="box">
                <h3>Certificates</h3>
                <p>${certificates}</p>
            </div>` : ''}
        `;

        document.getElementById('portfolioContent').innerHTML = portfolioContent;
        document.getElementById('portfolioDisplay').classList.remove('hidden');
        document.getElementById('portfolioName').textContent = plainName;
    };

    if (profileImage) {
        reader.readAsDataURL(profileImage);
    } else {
        reader.onload({ target: { result: '' } });
    }
});

document.getElementById('downloadPortfolio').addEventListener('click', async function() {
    const element = document.getElementById('portfolioDisplay');
    const button = document.getElementById('downloadPortfolio');
    if (typeof html2pdf !== 'function') { window.print(); return; }
    // Hiding the button under keyboard focus dropped focus to
    // the page body for the whole export; the generated name is
    // the keyboard home while it runs, and focus returns after.
    const hadFocus = document.activeElement === button;
    button.hidden = true;
    if (hadFocus) document.getElementById('portfolioName').focus({ preventScroll: true });
    try { await html2pdf().from(element).save('portfolio.pdf'); }
    catch { window.print(); }
    finally {
        button.hidden = false;
        if (hadFocus && document.activeElement === document.getElementById('portfolioName')) {
            button.focus({ preventScroll: true });
        }
    }
});
