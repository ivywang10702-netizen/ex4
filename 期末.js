$(document).ready(function () {
    const $menu = $('.menu');
    const $nav = $('#main-nav');
    const mobile = window.matchMedia('(max-width: 768px)');

    // RWD：桌機顯示導覽，手機預設收起。
    function syncMenu() {
        $nav.stop(true, true).toggle(!mobile.matches);
        $menu.attr('aria-expanded', String(!mobile.matches));
    }

    syncMenu();
    mobile.addEventListener('change', syncMenu);

    // jQuery：手機漢堡選單。
    $menu.on('click', function () {
        const isOpen = $menu.attr('aria-expanded') === 'true';

        $menu.attr('aria-expanded', String(!isOpen));
        $nav.stop(true, true).slideToggle(200);
    });

    // 手機點首頁介紹的錨點時，順手收起導覽。
    $nav.find('a[href="#intro"]').on('click', function () {
        if (mobile.matches) {
            $nav.stop(true, true).hide();
            $menu.attr('aria-expanded', 'false');
        }
    });

    // 圖鑑：jQuery 讀取外部 JSON。
    const $guidePanels = $('#guide-panels');

    if ($guidePanels.length) {
        $.getJSON('data/behaviors.json')
            .done(function (categories) {
                const template = document.getElementById('guide-card');
                const $guideTabs = $('#guide-tabs');

                function showCategory(category) {
                    // 標示選取的分類，清空上一組卡片。
                    $guideTabs.children().attr('aria-pressed', 'false');
                    $guideTabs.find('[data-category="' + category.id + '"]')
                        .attr('aria-pressed', 'true');
                    $guidePanels.empty();

                    // 每筆資料產生一張卡片。
                    category.cards.forEach(function (record) {
                        const $card = $(template.content.firstElementChild.cloneNode(true));
                        const $visual = $card.find('.behavior-visual');

                        $visual.attr('aria-label', record.alt);

                        if (record.image) {
                            $visual.css('background-image', 'url("' + record.image + '")');
                        } else {
                            $visual.addClass('behavior-sprite')
                                .css('background-position', record.spritePosition);
                        }

                        $card.find('h2').text(record.title);
                        $card.find('.observation').text(record.observation);
                        $card.find('.response').text(record.response);
                        $guidePanels.append($card);
                    });
                }

                // 依照 JSON 建立分類按鈕。
                categories.forEach(function (category) {
                    $('<button type="button" class="gallery-tab" aria-controls="guide-panels"></button>')
                        .attr('data-category', category.id)
                        .text(category.label)
                        .on('click', function () {
                            showCategory(category);
                        })
                        .appendTo($guideTabs);
                });

               // 讀取網址最後面的分類，例如 guide.html#playful。
function showCategoryFromHash() {
    const categoryId = window.location.hash.slice(1);

    const selectedCategory = categories.find(function (category) {
        return category.id === categoryId;
    });

    showCategory(selectedCategory || categories[0]);
}

showCategoryFromHash();
window.addEventListener('hashchange', showCategoryFromHash);

            })
            .fail(function () {
                $guidePanels.text(
                    '無法讀取圖鑑資料。請確認 data/behaviors.json 路徑，並用 Live Server 開啟網站。'
                );
            });
    }

    // 首頁說明書：三個按鈕依順序對應三組圖文。
    const $handbookTabs = $('#handbook .list');
    const $handbookPanels = $('#handbook .content');

    $handbookTabs.attr('aria-pressed', 'false');
    $handbookTabs.first().addClass('ch_bg').attr('aria-pressed', 'true');
    $handbookPanels.hide().first().show();

    $handbookTabs.on('click', function () {
        const $selected = $(this);

        if ($selected.hasClass('ch_bg')) return;

        const index = $handbookTabs.index(this);
        $handbookTabs.removeClass('ch_bg').attr('aria-pressed', 'false');
        $selected.addClass('ch_bg').attr('aria-pressed', 'true');
        $handbookPanels.stop(true, true).hide().eq(index).fadeIn(600);
    });

    // Swiper：首頁保留滑動、左右箭頭、圓點和自動播放。
    if ($('.mySwiper').length && typeof Swiper !== 'undefined') {
        new Swiper('.mySwiper', {
            speed: 550,
            rewind: true,
            spaceBetween: 0,
            centeredSlides: true,
            autoplay: {
                delay: 4000,
                disableOnInteraction: false
            },
            pagination: {
                el: '.swiper-pagination',
                clickable: true
            },
            navigation: {
                nextEl: '.swiper-button-next',
                prevEl: '.swiper-button-prev'
            }
        });
    }
});
$(function () {
    const $quiz = $('#dog-quiz-form');

    if (!$quiz.length) {
        return;
    }

    const questions = [
        {
            name: 'tail',
            answer: 'pause',
            explanation: '搖尾巴要搭配移動方向一起看。牠正在後退時，可以先停下來，留點空間。'
        },
        {
            name: 'play',
            answer: 'invite',
            explanation: '前低後高，加上輕快跳開又回頭，可能是一連串邀玩動作。'
        },
        {
            name: 'nose',
            answer: 'context',
            explanation: '舔鼻子可能出現在不同情境。一起留意牠的頭、腳步，以及剛才發生的事。'
        }
    ];

    const $result = $('#dog-quiz-result');

    function clearResults() {
        $quiz.find('.quiz-feedback').text('').prop('hidden', true);
        $result.text('');
    }

    $quiz.on('submit', function (event) {
        event.preventDefault();

        const answers = new FormData(this);
        let correctCount = 0;

        questions.forEach(function (question) {
            const isCorrect = answers.get(question.name) === question.answer;

            if (isCorrect) {
                correctCount += 1;
            }

            const feedback = isCorrect ? '答對了。' : '再想想。';

            $('#quiz-' + question.name + '-feedback')
                .text(feedback + question.explanation)
                .prop('hidden', false);
        });

        $result.text('答對 ' + correctCount + '／' + questions.length + ' 題，解析在各題下方。');
    });

    $quiz.on('reset', clearResults);
    $quiz.on('change', 'input[type="radio"]', clearResults);
});