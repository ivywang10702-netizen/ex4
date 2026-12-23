$(document).ready(function () {
    // 手機選單：依照螢幕寬度決定導覽列是否顯示。
    const $menu = $('.menu');
    const $nav = $('#main-nav');
    const mobile = window.matchMedia('(max-width: 768px)');

    function syncMenu() {
        $nav.stop(true, true).toggle(!mobile.matches);
        $menu.attr('aria-expanded', String(!mobile.matches));
    }

    syncMenu();
    mobile.addEventListener('change', syncMenu);

    // 點擊漢堡按鈕時，展開或收起導覽列。
    $menu.on('click', function () {
        const isOpen = $menu.attr('aria-expanded') === 'true';

        $menu.attr('aria-expanded', String(!isOpen));
        $nav.stop(true, true).slideToggle(200);
    });

    // 手機點擊首頁介紹連結時，收起導覽列。
    $nav.find('a[href="#intro"]').on('click', function () {
        if (mobile.matches) {
            $nav.stop(true, true).hide();
            $menu.attr('aria-expanded', 'false');
        }
    });

    // 圖鑑卡片的顯示區。
    const $guidePanels = $('#guide-panels');

    // 頁面有圖鑑顯示區時，才使用 jQuery 讀取 JSON。
    if ($guidePanels.length) {
        $.getJSON('data/behaviors.json')
            .done(function (categories) {
                // 從 guide.html 取得卡片模板和放分類按鈕的位置。
                const template = document.getElementById('guide-card');
                const $guideTabs = $('#guide-tabs');

                // 接收一組分類資料，更新選取狀態和顯示的卡片。
                function showCategory(category) {
                    $guideTabs.children().attr('aria-pressed', 'false');
                    $guideTabs.find('[data-category="' + category.id + '"]')
                        .attr('aria-pressed', 'true');

                    // 清除上一個分類的卡片。
                    $guidePanels.empty();

                    // cards 是這個分類的卡片清單，每筆資料複製一張模板。
                    category.cards.forEach(function (record) {
                        const $card = $(template.content.firstElementChild.cloneNode(true));
                        const $visual = $card.find('.behavior-visual');

                        // alt 提供圖片的無障礙說明。
                        $visual.attr('aria-label', record.alt);

                        // image 是單張圖片路徑，spritePosition 是合圖中的顯示位置。
                        if (record.image) {
                            $visual.css('background-image', 'url("' + record.image + '")');
                        } else {
                            $visual.addClass('behavior-sprite')
                                .css('background-position', record.spritePosition);
                        }

                        // 將 JSON 的標題、觀察線索與回應方式填入卡片。
                        // .text() 會將欄位內容當作純文字顯示。
                        $card.find('h2').text(record.title);
                        $card.find('.observation').text(record.observation);
                        $card.find('.response').text(record.response);

                        // 將完成的卡片加入頁面的圖鑑顯示區。
                        $guidePanels.append($card);
                    });
                }

                // 依 JSON 資料建立分類按鈕。
                // id 是分類代號，label 是按鈕顯示的文字。
                categories.forEach(function (category) {
                    $('<button type="button" class="gallery-tab" aria-controls="guide-panels"></button>')
                        .attr('data-category', category.id)
                        .text(category.label)
                        .on('click', function () {
                            // 使用已載入的資料，顯示這顆按鈕對應的分類。
                            showCategory(category);
                        })
                        .appendTo($guideTabs);
                });

                // 讀取網址的分類代號，例如 guide.html#playful 的 playful。
                function showCategoryFromHash() {
                    const categoryId = window.location.hash.slice(1);

                    const selectedCategory = categories.find(function (category) {
                        return category.id === categoryId;
                    });

                    // 有符合的分類就顯示該組，否則顯示第一組。
                    showCategory(selectedCategory || categories[0]);
                }

                // 初次載入或網址片段變更時，更新圖鑑分類。
                showCategoryFromHash();
                window.addEventListener('hashchange', showCategoryFromHash);
            })
            .fail(function () {
                // JSON 載入失敗時，顯示錯誤提示。
                $guidePanels.text(
                    '無法讀取圖鑑資料。請確認 data/behaviors.json 路徑，並用 Live Server 開啟網站。'
                );
            });
    }

    // 首頁說明書：三個按鈕依順序對應三組圖文。
    const $handbookTabs = $('#handbook .list');
    const $handbookPanels = $('#handbook .content');

    // 首次載入時選取第一個按鈕，並顯示第一組圖文。
    $handbookTabs.attr('aria-pressed', 'false');
    $handbookTabs.first().addClass('ch_bg').attr('aria-pressed', 'true');
    $handbookPanels.hide().first().show();

    $handbookTabs.on('click', function () {
        const $selected = $(this);

        // 重複點選目前的按鈕時，維持目前顯示的內容。
        if ($selected.hasClass('ch_bg')) return;

        // 取得按鈕的位置，並更新頁籤的選取狀態。
        const index = $handbookTabs.index(this);
        $handbookTabs.removeClass('ch_bg').attr('aria-pressed', 'false');
        $selected.addClass('ch_bg').attr('aria-pressed', 'true');

        // 隱藏其他圖文，淡入同位置的內容。
        $handbookPanels.stop(true, true).hide().eq(index).fadeIn(600);
    });

    // 首頁封面：初始化 Swiper 的滑動、自動播放、圓點和箭頭。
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

    // 圖鑑小測驗：頁面有測驗表單時，設定計分與解析。
    const $quiz = $('#dog-quiz-form');

    if (!$quiz.length) {
        return;
    }

    // name 對應選項的名稱，answer 是正解，explanation 是題目解析。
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

    // 清空各題解析與總分。
    function clearResults() {
        $quiz.find('.quiz-feedback').text('').prop('hidden', true);
        $result.text('');
    }

    // 送出時讀取使用者選擇的答案，並在目前頁面計分。
    $quiz.on('submit', function (event) {
        event.preventDefault();

        const answers = new FormData(this);
        let correctCount = 0;

        questions.forEach(function (question) {
            // 將使用者答案與正解比對，答對時累加分數。
            const isCorrect = answers.get(question.name) === question.answer;

            if (isCorrect) {
                correctCount += 1;
            }

            // 將作答結果和解析放到各題下方。
            const feedback = isCorrect ? '答對了。' : '再想想。';

            $('#quiz-' + question.name + '-feedback')
                .text(feedback + question.explanation)
                .prop('hidden', false);
        });

        // 顯示本次作答的總分。
        $result.text('答對 ' + correctCount + '／' + questions.length + ' 題，解析在各題下方。');
    });

    // 重新作答或更改選項時，清除上一次的分數和解析。
    $quiz.on('reset', clearResults);
    $quiz.on('change', 'input[type="radio"]', clearResults);
});