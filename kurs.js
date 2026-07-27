document.addEventListener("DOMContentLoaded", () => {
    // 1. Scroll bo'lganda bo'limlar chiqishi (Animation)
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('show');
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.animate-on-scroll').forEach(el => observer.observe(el));

    // 2. Swiper Sozlamalari
    const swiper = new Swiper(".courseSwiper", {
        effect: "coverflow",
        grabCursor: true,
        centeredSlides: true,
        slidesPerView: "auto",
        loop: true,
        speed: 800,

        keyboard: {
            enabled: true,
            onlyInViewport: true,
            pageUpDown: true,
        },

        mousewheel: {
            invert: false,
            thresholdDelta: 50,
        },

        coverflowEffect: {
            rotate: 0,
            stretch: 0,
            depth: 100,
            modifier: 2.5,
            slideShadows: false,
        }
    });
});

// Har bir kurs uchun ma'lumotlar to'plami
const courseData = {
    'C++': {
        title: 'C++ DASTURLASH',
        desc: 'Tizimli dasturlash va murakkab algoritmlarni o\'rganish uchun eng kuchli tillardan biri.',
        duration: '6 oy',
        lessons: '48 ta video dars',
        link: 'cplus.html'
    },
    'JavaScript': {
        title: 'JavaScript',
        desc: 'Web-dasturlashning yuragi. Interaktiv va zamonaviy saytlar yaratishni o\'rganing.',
        duration: '4 oy',
        lessons: '60 ta video dars',
        link: 'java.html'
    },
    'Python': {
        title: 'Python',
        desc: 'Sun\'iy intellekt va ma\'lumotlar tahlili olamiga Python bilan kiring.',
        duration: '5 oy',
        lessons: '52 ta video dars',
        link: 'pyth.html'
    },
    'Matematika': {
        title: 'Matematika',
        desc: 'Mantiqiy fikrlashni rivojlantirish va oliy matematika asoslarini chuqur o\'rganing.',
        duration: '9 oy',
        lessons: '120 ta video dars',
        link: 'matematika.html'
    },
    'Iqtisodiyot': {
        title: 'Iqtisodiyot',
        desc: 'Mikro va makroiqtisodiyot hamda moliyaviy tahlil asoslarini mukammal o\'rganing.',
        duration: '6 oy',
        lessons: '72 ta video dars',
        link: 'iqtisod.html'
    },
    'Psixologiya': {
        title: 'Psixologiya',
        desc: 'Inson psixologiyasi, munosabatlar va shaxsiy rivojlanish sirlari.',
        duration: '4 oy',
        lessons: '40 ta video dars',
        link: 'text.html'
    },
    'Turk tili': {
        title: 'Turk tili',
        desc: 'Noldan boshlab erkin gaplashish va grammatikani o\'rganish kursi.',
        duration: '3 oy',
        lessons: '36 ta video dars',
        link: 'turk.html'
    },
    'Rus tili': {
        title: 'Rus tili',
        desc: 'So\'zlashuv va yozish ko\'nikmalarini mukammallashtirish kursi.',
        duration: '4 oy',
        lessons: '48 ta video dars',
        link: 'rus.html'
    },
    'Ingliz tili': {
        title: 'Ingliz tili',
        desc: 'General English va IELTS tayyorgarlik uchun maxsus darsliklar.',
        duration: '6 oy',
        lessons: '80 ta video dars',
        link: 'ingliz.html'
    },
    'C#': {
        title: 'C# .NET',
        desc: '.NET platformasida zamonaviy dasturlar va backend tizimlar yaratish.',
        duration: '6 oy',
        lessons: '50 ta video dars',
        link: 'csharp.html'
    },
    'CSS': {
        title: 'Web CSS',
        desc: 'Veb-saytlarga zamonaviy ko\'rinish va vizual effektlar berishni o\'rganing.',
        duration: '2 oy',
        lessons: '24 ta video dars',
        link: 'css.html'
    },
    'HTML': {
        title: 'Web HTML',
        desc: 'Veb-saytlarning asosiy tuzilishi va karkasini yaratish.',
        duration: '1 oy',
        lessons: '15 ta video dars',
        link: 'coding.html'
    }
};

let currentCourseLink = "#";

// KURS TANLASH VA AVTOMATIK PASTGA TUSHISH FUNKSIYASI
function selectCourse(courseName) {
    const data = courseData[courseName];

    // 1. Ovoz effektini ijro etish
    const clickSound = document.getElementById('click-sound');
    if (clickSound) {
        clickSound.volume = 0.6;
        clickSound.currentTime = 0;
        clickSound.play().catch(e => console.log("Audio tinglash faollashtirilmadi"));
    }

    // 2. HTML mazmunini yangilash
    if (data) {
        const titleEl = document.getElementById('course-title');
        if (titleEl) titleEl.innerText = data.title;

        const bgTitle = document.getElementById('bg-title');
        if (bgTitle) bgTitle.innerText = courseName;

        const descEl = document.getElementById('course-description');
        if (descEl) descEl.innerText = data.desc;

        const durationEl = document.getElementById('course-duration');
        if (durationEl) durationEl.innerText = data.duration;

        const lessonsEl = document.getElementById('course-lessons');
        if (lessonsEl) lessonsEl.innerText = data.lessons;

        currentCourseLink = data.link;

        // Vizual munosabat (fade animation)
        const detailBlock = document.querySelector('.character-detail');
        if (detailBlock) {
            detailBlock.style.opacity = '0.4';
            setTimeout(() => { detailBlock.style.opacity = '1'; }, 200);
        }
    }

    // 3. Ekranni pastdagi detail bo'limiga silliq tushirish
    const detailSection = document.getElementById('detail');
    if (detailSection) {
        detailSection.scrollIntoView({ 
            behavior: 'smooth', 
            block: 'center' 
        });
    }
}

// KURSGA KIRISH TUGMASI HODISASI
function goToCourse() {
    if (currentCourseLink && currentCourseLink !== "#") {
        window.location.href = currentCourseLink;
    } else {
        alert("Iltimos, avval ro'yxatdan biror kursni tanlang!");
    }
}