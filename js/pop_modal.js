(() => {
    const certificateGroups = {
        ine: {
            titleKey: 'cert-group-ine',
            items: [
                {
                    src: 'images/INE_eWPT.png',
                    url: 'https://certs.ine.com/9d10a908-67b8-4200-b575-77decbd60b9e#acc.CYQTU4K1',
                    captionKey: 'cert-cap-ewpt'
                },
                {
                    src: 'images/INE_eJPT.png',
                    url: 'https://certs.ine.com/1b352afe-b2f5-467b-aeff-856059b076ef#acc.9KQkGInY',
                    captionKey: 'cert-cap-ejpt'
                }
            ]
        },
        HTB: {
            titleKey: 'cert-group-htb',
            items: [
                {
                    src: 'images/CYBAPO2025.png',
                    url: 'https://app.hackthebox.com/profile/1792053',
                    captionKey: 'cert-cap-htb'
                }
            ]
        },
        google: {
            titleKey: 'cert-group-google',
            items: [
                {
                    src: 'images/google-cloud-cybersecurity-certificate.png',
                    url: 'https://www.credly.com/badges/3059fac1-74da-4edc-98aa-0d6eca5aabb3',
                    captionKey: 'cert-cap-gcp1'
                },
                {
                    src: 'images/google-cloud-computing-foundations-certificate.png',
                    url: 'https://www.credly.com/badges/e1dbe918-ac1b-4f94-9158-1e0a77085186',
                    captionKey: 'cert-cap-gcp2'
                },
                {
                    src: 'images/Secure_Google_Cloud_Network.png',
                    url: 'https://www.credly.com/badges/8f6bf3d6-ad6a-4bb2-8ba7-b0d66c02dcfd',
                    captionKey: 'cert-cap-gcp3'
                },
                {
                    src: 'images/Load_Balancing_on_Compute_Engine.png',
                    url: 'https://www.credly.com/badges/ef7da482-b726-4da2-8d99-d449d31f87a0',
                    captionKey: 'cert-cap-gcp4'
                },
                {
                    src: 'images/Data_for_ML_APIs.png',
                    url: 'https://www.credly.com/badges/0ef711ff-1694-438c-ac4d-5685dc5b090b',
                    captionKey: 'cert-cap-gcp5'
                },
                {
                    src: 'images/App_Dev_Environment.png',
                    url: 'https://www.credly.com/badges/d0788f9b-4949-48c2-977b-9f87aac9289a',
                    captionKey: 'cert-cap-gcp6'
                }
            ]
        },
        THM: {
            titleKey: 'cert-group-thm',
            items: [
                {
                    src: 'images/THM-EKDTPXQSPM.png',
                    url: 'https://tryhackme.com/p/SdkSdk',
                    captionKey: 'cert-cap-thm'
                }
            ]
        },
        udemy: {
            titleKey: 'cert-group-udemy',
            items: [
                {
                    src: 'images/UC-Certificate-1.jpg',
                    url: '',
                    captionKey: 'cert-cap-udemy1'
                },
                {
                    src: 'images/UC-Certificate-2.jpg',
                    url: '',
                    captionKey: 'cert-cap-udemy2'
                }
            ]
        }
    };

    let activeGroupKey = null;
    let currentIndex = 0;

    const modal = document.getElementById('certificates-modal');
    const modalTitle = document.getElementById('modal-title');
    const modalCounter = document.getElementById('modal-counter');
    const modalImage = document.getElementById('certificate-image');
    const modalCaption = document.getElementById('modal-caption');
    const modalLink = document.getElementById('certificate-link');
    const prevBtn = document.getElementById('modal-prev');
    const nextBtn = document.getElementById('modal-next');

    function getLang() {
        return document.documentElement.lang && translations[document.documentElement.lang]
            ? document.documentElement.lang
            : 'en';
    }

    function t(key) {
        const lang = getLang();
        return (translations[lang] && translations[lang][key]) || (translations.en && translations.en[key]) || key;
    }

    function renderModalContent() {
        if (!activeGroupKey || !certificateGroups[activeGroupKey]) return;
        const group = certificateGroups[activeGroupKey];
        const items = group.items;
        const item = items[currentIndex];

        modalTitle.textContent = t(group.titleKey);
        modalCounter.textContent = items.length > 1 ? `(${currentIndex + 1} ${t('modal-of')} ${items.length})` : '';
        modalImage.src = item.src;
        modalImage.alt = t(item.captionKey);
        modalCaption.textContent = t(item.captionKey);

        if (item.url) {
            modalLink.href = item.url;
            modalLink.textContent = t('modal-verify');
            modalLink.classList.remove('hidden');
        } else {
            modalLink.removeAttribute('href');
            modalLink.classList.add('hidden');
        }

        const singleItem = items.length <= 1;
        prevBtn.classList.toggle('hidden', singleItem);
        nextBtn.classList.toggle('hidden', singleItem);
    }

    window.showCertificates = function (certType) {
        if (!certificateGroups[certType] || !modal) return;
        activeGroupKey = certType;
        currentIndex = 0;
        renderModalContent();
        modal.classList.add('open');
        modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    };

    window.closeModal = function () {
        if (!modal) return;
        modal.classList.remove('open');
        modal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
        activeGroupKey = null;
    };

    window.changeImage = function (direction) {
        if (!activeGroupKey) return;
        const total = certificateGroups[activeGroupKey].items.length;
        currentIndex = (currentIndex + direction + total) % total;
        renderModalContent();
    };

    window.refreshCertificateModal = function () {
        if (modal && modal.classList.contains('open')) {
            renderModalContent();
        }
    };

    if (modal) {
        modal.addEventListener('click', (event) => {
            if (event.target === modal) {
                window.closeModal();
            }
        });
    }

    document.addEventListener('keydown', (event) => {
        if (!modal || !modal.classList.contains('open')) return;
        if (event.key === 'Escape') {
            window.closeModal();
        } else if (event.key === 'ArrowLeft') {
            window.changeImage(-1);
        } else if (event.key === 'ArrowRight') {
            window.changeImage(1);
        }
    });
})();
