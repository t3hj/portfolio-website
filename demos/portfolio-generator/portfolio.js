function escapeHTML(value) { return String(value).replace(/[&<>"']/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character])); }
function safeURL(value, host) { try { const url = new URL(String(value).trim()); const hostOk = !host || url.hostname === host || url.hostname === 'www.' + host; return ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password && hostOk ? escapeHTML(url.href) : ''; } catch { return ''; } }
function cleanField(id) { return escapeHTML(document.getElementById(id).value.trim()); }
document.getElementById('addExperience').addEventListener('click', function() {
    const experienceList = document.getElementById('experienceList');
    const newExperience = document.createElement('div');
    newExperience.innerHTML = `
        <input type="text" placeholder="Job Title (e.g., Junior Accountant)">
        <input type="text" placeholder="Company (e.g., ABC Company, Marseilles, France)">
        <input type="text" placeholder="Duration (e.g., Jan 2017 – Sept 2019)">
        <textarea placeholder="Description"></textarea>
    `;
    experienceList.appendChild(newExperience);
});

document.getElementById('addEducation').addEventListener('click', function() {
    const educationList = document.getElementById('educationList');
    const newEducation = document.createElement('div');
    newEducation.innerHTML = `
        <input type="text" placeholder="Degree (e.g., Degree in Accounting and Finance)">
        <input type="text" placeholder="Institution (e.g., University of Bordeaux, France)">
        <input type="text" placeholder="Year (e.g., Sept 2014 – June 2017)">
    `;
    educationList.appendChild(newEducation);
});

document.getElementById('generatePortfolio').addEventListener('click', function() {
    const profileImageInput = document.getElementById('profileImage');
    const profileImage = profileImageInput.files[0];
    const name = cleanField('name');
    const role = cleanField('role');
    const phone = cleanField('phone');
    const email = cleanField('email');
    const address = cleanField('address');
    const linkedin = safeURL(document.getElementById('linkedin').value, 'linkedin.com');
    const github = safeURL(document.getElementById('github').value, 'github.com');
    const languages = cleanField('languages');
    const hobbies = cleanField('hobbies');
    const summary = cleanField('summary');
    const certificates = cleanField('certificates');

    const entryBox = (values, labels) => {
        const filled = values.map(value => value.trim());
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

    if (profileImage && (!profileImage.type.startsWith('image/') || profileImage.size > 5 * 1024 * 1024)) {
        alert('Choose an image smaller than 5 MB.');
        return;
    }
    const reader = new FileReader();
    reader.onerror = function() { alert('That profile image could not be read, so nothing was generated. Try another image, or remove it.'); };
    reader.onload = function(e) {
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
        document.getElementById('portfolioName').textContent = document.getElementById('name').value.trim(); // Ensure the name is set here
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
    button.hidden = true;
    try { await html2pdf().from(element).save('portfolio.pdf'); }
    catch { window.print(); }
    finally { button.hidden = false; }
});
