---
type: lesson
course: unreal-for-programmers
title: Шар и разрушаемые кубы — столкновения, Flow Control и таймеры
description: Доделываем портал, разбираем коллизии и собираем мини-арканоид с отскакивающим шаром, разрушаемыми кубами и спавнером.
block: Первые шаги в Unreal Engine
status: Урок
pain: Как понять, какой узел выполняется каждый кадр, какой срабатывает при попадании, а какой продолжает цепочку позже?
mainIdea: Tick двигает шар, Hit сообщает о столкновении, а таймер запускает новые шары с интервалом.
order: 2
updated: 2026-12-05
---

Сначала доделаем портал из домашнего задания. На его примере разберёмся, откуда Blueprint узнаёт, кто вошёл в зону, и как один актор может переместить другой. Затем соберём мини-арканоид. Шар будет отскакивать от стен и отнимать у кубов прочность, а спавнер будет выпускать новые шары по таймеру.

Продолжаем в проекте Third Person из [первого урока](/academy/unreal-for-programmers/01-blueprint-lamp). Для первой части подойдёт пустой Actor Blueprint с двумя зонами. Модель и свечение можно добавить позже.

## Разбор домашнего задания {#разминка-лампа-и-события-зоны}

На занятии ученик показал свою версию домашки — `BP_MagicPortal`. Когда персонаж подходит к арке, появляется поверхность портала и включается свет. Когда он уходит, оба компонента снова скрываются.

![Event Graph BP_MagicPortal. Begin Overlap показывает Portal Surface и Portal Light, End Overlap скрывает их.](/academy/unreal-for-programmers/portal-homework-graph.webp)

Обе цепочки начинаются с событий `ActivationSphere`. Синий пин `Other Actor` даёт ссылку на того, кто вошёл в сферу или вышел из неё. Узел `==` сравнивает эту ссылку с результатом `Get Player Pawn` с индексом `0`. `Branch` пропускает выполнение дальше только при совпадении. На входе два узла `Set Visibility` включают `Portal Surface` и `Portal Light`. На выходе те же два компонента получают `New Visibility = false`.

В Play подойдите к порталу, отойдите и вернитесь. Поверхность и свет снова должны включиться. Если у вас из домашки получилась лампа или сигнальный столб, проверьте ту же последовательность на своём объекте.

## Почему через портал не пройти

На занятии подсветка включалась, но персонаж упирался в поверхность портала. `Set Visibility` меняет видимость компонента. Коллизия настраивается отдельно, поэтому даже скрытая поверхность может остановить игрока.

### Смотрим коллизию на уровне

В верхней панели Viewport откройте меню режима отображения `Lit` и выберите **Player Collision**. Так видно, где на карте находятся формы коллизии, с которыми может столкнуться пешка. На кадре цветная геометрия видна прямо в проходе. После проверки вернитесь в `Lit`. [Epic Games — режимы Viewport](https://dev.epicgames.com/documentation/unreal-engine/viewport-modes-in-unreal-engine#playercollision)

![Player Collision в меню Viewport. Цветная форма коллизии видна в проходе портала.](/academy/unreal-for-programmers/portal-player-collision.webp)

### Проверяем форму коллизии меша

Откройте Static Mesh арки в Content Browser. В редакторе меша нажмите значок глаза над Viewport и включите **Simple Collision**. Зелёный каркас показывает упрощённые формы коллизии меша. На скриншоте у арки три формы: две по сторонам и одна сверху. Посмотрите, остаётся ли между ними место для капсулы персонажа.

![Static Mesh Editor. Простая коллизия арки показана зелёными контурами вокруг стоек и перекладины.](/academy/unreal-for-programmers/portal-simple-collision.webp)

Если форму нужно поправить, откройте меню **Collision**. Команда **Add Box Simplified Collision** добавит бокс размером со весь меш. Для арки такой бокс перекроет проход, пока вы его не уменьшите и не подгоните. Расставьте отдельные боксы по стойкам и над проходом. Правка сохранится в ассете меша и затронет все его экземпляры. [Epic Games — простая коллизия Static Mesh](https://dev.epicgames.com/documentation/en-us/unreal-engine/add-simple-collision-to-a-static-mesh-in-unreal-engine)

![Меню Collision в Static Mesh Editor с командой Add Box Simplified Collision.](/academy/unreal-for-programmers/portal-add-box-collision.webp)

Если меш и зона смещены друг относительно друга, сравните их относительные трансформации в Blueprint. У меша может быть смещён `pivot` — точка, вокруг которой он вращается и масштабируется. Подвиньте меш относительно корня Blueprint, а зону выставьте отдельно.

### Оставляем проход и проверяем событие

В `BP_MagicPortal` выберите компонент `PortalSurface`. Если он нужен только для визуального эффекта, поставьте ему **No Collision**. Если поверхность должна реагировать на другие объекты, оставьте нужные ответы на их каналы и выставьте **Ignore** для `Pawn`. Проверьте у капсулы персонажа `Object Type = Pawn`. Если вы используете свой тип объекта, настройте ответ на него. Запустите Play и проверьте, что через арку теперь можно пройти.

За события подсветки отвечает `ActivationSphere`. Дальше добавим отдельный `Box` для телепорта. В настройках обеих зон **Pawn → Overlap** позволяет капсуле пройти насквозь. Чтобы сработали `Begin Overlap` и `End Overlap`, включите **Generate Overlap Events** у зоны и у капсулы. Проверьте и обратный ответ: если капсула игнорирует тип объекта зоны, событие не придёт. [Epic Games — OnComponentBeginOverlap](https://dev.epicgames.com/documentation/unreal-engine/API/Runtime/Engine/Components/UPrimitiveComponent/OnComponentBeginOverlap?application_version=5.5)

## Доделываем портал

### Разделяем приближение и вход

Оставьте `ActivationSphere` вокруг арки для подсветки. Добавьте `Box Collision`, назовите его `Box` и подгоните его размер под проход. Если у вас пустой Blueprint, поставьте его на уровень и используйте этот бокс как зону входа.

У `Box` выберите пресет `Custom` и `Collision Enabled → Query Only`. Примените настройки перекрытия из предыдущего шага и добавьте `On Component Begin Overlap (Box)`. Для первого прогона подключите белый провод из события в `Print String`, а в `In String` передайте имя из `Other Actor → Get Display Name`. Подойдите к арке и затем пройдите сквозь неё. Имя персонажа должно появиться при входе в бокс.

### Проверяем, кто вошёл

`Other Actor` — ссылка на весь вошедший объект. `Other Comp` указывает на конкретный компонент, например капсулу персонажа. Для телепорта нужна ссылка на актор целиком.

**Почему `Player Index = 0`?** `Get Player Pawn` берёт `PlayerController` по индексу и возвращает пешку, которой тот сейчас управляет. Индексы начинаются с нуля, а локальные игроки идут первыми. В одиночной игре и на обычном сетевом клиенте с одним локальным игроком `0` даёт его пешку, если она уже под управлением. В сплитскрине это первый локальный игрок. [Epic Games — Get Player Pawn](https://dev.epicgames.com/documentation/unreal-engine/BlueprintAPI/Game/GetPlayerPawn)

На сервере индекс `0` по-прежнему указывает только на одну запись. На listen-сервере с одним локальным игроком это пешка хоста, на выделенном сервере локального игрока нет, и первой записью может быть контроллер подключённого клиента. Для портала, который должен принимать любого игрока, берите `Other Actor` из события входа и проверяйте его. [Epic Games — порядок PlayerController](https://dev.epicgames.com/documentation/unreal-engine/API/Runtime/Engine/UGameplayStatics/GetPlayerController)

![Четыре варианта проверки Other Actor. Cast To Character, сравнение с Get Player Pawn(0), поиск компонента через Get Component by Class и проверка тега Player.](/academy/unreal-for-programmers/portal-actor-checks.webp)

На скриншоте собраны четыре отдельных варианта. Чтобы попробовать один, подключите белый провод из `Begin Overlap` к `Cast`, `Is Valid` или нужному `Branch`.

| Кого пропускает портал | Что проверить |
| --- | --- |
| Одну конкретную пешку | Сравните `Other Actor` с `Get Player Pawn(0)` через `==`. Ветка `True` сработает, только если это один и тот же объект. |
| Акторов одного точного класса | Получите класс через `Get Class` и сравните его с нужным классом через `==`. Дочерний класс при таком сравнении даст `False`. |
| Персонажей нужного класса и его потомков | Подайте `Other Actor` в `Object` узла `Cast To Character` или приведите к своему базовому Blueprint персонажа. После удачного Cast можно пользоваться функциями этого класса. Чтобы пропускать только персонажей под управлением человека, вызовите `Is Player Controlled` на `As Character` и передайте результат в `Branch`. |
| Акторов с нужным тегом | Вызовите `Actor Has Tag` у `Other Actor` и передайте результат в `Branch`. В графе проверяется тег `Player`. Добавьте его вручную в `Actor → Tags` у тех, кому разрешён проход. |
| Акторов с нужным компонентом | В `Get Component by Class` подайте `Other Actor` в `Target` и выберите конкретный класс компонента. Например, это может быть ваш компонент доступа к порталу. Передайте найденный компонент в `Is Valid`. Если компонента нет, продолжения по `Is Valid` не будет. |

Если разные классы должны поддерживать общую команду, можно проверить `Does Implement Interface`. К этому способу вернёмся в [уроке про взаимодействие с дверью и алтарём](/academy/unreal-for-programmers/04-door-interaction#вводим-контракт-взаимодействия).

В итоговом графе используем `Cast To Character`. Белый провод из события входа подключите к Cast, а синий `Other Actor` — к `Object`. С успешного выхода продолжим цепочку телепорта. `Cast Failed` подключите к `Print String` с текстом «каст провален». Эта ветка сработает, только если какой-то объект вызвал Overlap и оказался вне класса `Character`.

### Разбираем Transform и координаты

`Transform` — структура из трёх частей: `Location` хранит положение, `Rotation` — поворот, `Scale` — масштаб. У `Portal Surface` можно запросить трансформацию в двух системах координат.

- `Get Relative Transform` возвращает трансформацию компонента относительно его родителя. Если передвинуть портал целиком, смещение поверхности относительно родительского компонента сохранится.
- `Get World Transform` возвращает трансформацию в координатах уровня. Когда портал перемещается вместе с поверхностью, её мировое положение меняется.

Например, у родителя `X = 100`, поворот равен нулю, масштаб равен `1`. Если у поверхности относительный `X = 10`, её мировой `X` будет `110`. Передавайте мировые значения в `Set World Transform`, а относительные — в `Set Relative Transform`. [Epic Games — Get Relative Transform](https://dev.epicgames.com/documentation/unreal-engine/BlueprintAPI/Transformation/GetRelativeTransform)

![Граф Portal Surface. Верхняя цепочка меняет мировую координату X через Break и Make, нижняя показывает чтение и запись относительной трансформации.](/academy/unreal-for-programmers/portal-transform-break-make.webp)

1. Подайте `Get World Transform` поверхности в `Break Transform`. Узел разложит структуру на `Location`, `Rotation` и `Scale`.
2. Передайте `Location` в `Break Vector`, чтобы получить числа `X`, `Y`, `Z`. Как на скриншоте, прибавьте к `X` единицу через `+`. В `Make Vector` подайте новый `X` и исходные `Y` и `Z`.
3. Новый вектор подключите к `Location` в `Make Transform`, туда же передайте исходные `Rotation` и `Scale`. На выходе получится трансформация со сдвигом на `+1` по мировой оси X. Передайте её в `New Transform` узла `Set World Transform`, а саму поверхность — в `Target`.

`Break` и `Make` работают и с другими структурами Blueprint. Если поля нужны прямо на узле, щёлкните правой кнопкой по пину структуры и выберите `Split Struct Pin`. Команда `Recombine Struct Pin` вернёт единый пин. [Epic Games — структуры Blueprint](https://dev.epicgames.com/documentation/unreal-engine/blueprint-struct-variables-in-unreal-engine)

Зелёные узлы чтения и расчёта на этом графе отдают значения, когда они нужны следующему узлу. `Set World Transform` меняет компонент, когда в его белый вход приходит выполнение. На скриншоте этот вход свободен. Чтобы проверить пример, временно подключите его к `BeginPlay` и замените `+1` на `+100`. При запуске поверхность сдвинется по мировой оси X, сохранив поворот и масштаб. Нижняя цепочка возвращает компоненту его текущую относительную трансформацию, поэтому при запуске сама по себе поверхность не сдвинет. После опыта уберите временное соединение. [Epic Games — чистые функции и выполнение](https://dev.epicgames.com/documentation/unreal-engine/functions-in-unreal-engine)

### Выбираем место назначения {#дополнительно-точка-назначения-для-портала}

1. Поставьте на уровень `Target Point` вне зон портала. Оставьте место для капсулы персонажа, в том числе по высоте. `Set Actor Location` поставит центр капсулы персонажа в эту точку.
2. В `BP_MagicPortal` создайте переменную `Location to Move` типа `Target Point Object Reference`, включите `Instance Editable` и скомпилируйте Blueprint. Выделите экземпляр портала на карте и назначьте `Target Point` в его `Details`. Это ссылка на конкретную точку на уровне. Два экземпляра портала могут ссылаться на разные точки. [Epic Games — ссылки на акторы](https://dev.epicgames.com/documentation/unreal-engine/set-and-get-an-actor-reference-in-unreal-engine)
3. Перетащите `Location to Move` в граф как `Get`. Нажмите на узел правой кнопкой и выберите `Convert to Validated Get`. Подайте в него белый провод с успешного выхода Cast. `Is Valid` пропускает выполнение дальше, если точка задана и доступна. Подключите `Is Not Valid` к `Print String` с сообщением «локация не установлена».
4. С выхода `Is Valid` вызовите `Set Actor Location`. В `Target` подайте `As Character` из Cast, а в `New Location` — результат `Get Actor Location`, вызванного у `Location to Move`. Так точка даёт мировые координаты, а перемещается вошедший персонаж. Как на графе, оставьте `Sweep` выключенным и включите `Teleport`. Поворот персонажа при этом сохраняется. [Epic Games — Set Actor Location](https://dev.epicgames.com/documentation/unreal-engine/API/Runtime/Engine/GameFramework/AActor/K2_SetActorLocation?application_version=5.5)

![В Details выбранного портала поле Location to Move ссылается на Target Point справа от арки.](/academy/unreal-for-programmers/portal-target-point.webp)

:::blueprintue Event Graph телепорта BP_MagicPortal
https://blueprintue.com/blueprint/ti77kc4l/
/academy/unreal-for-programmers/portal-teleport-graph.webp
Итоговый граф портала. Begin Overlap передаёт Other Actor в Cast To Character, затем Validated Get проверяет Location to Move. На успешной ветке Set Actor Location переносит персонажа.
:::

### Сравниваем узлы перемещения

В основном графе выключенный `Sweep` означает, что стены между порталом и точкой назначения не влияют на перенос. При включённом `Sweep` Unreal проверяет путь корневого компонента и может остановить движение раньше. Галочка `Teleport` у `Set Actor Location` отвечает за состояние физики, например за сохранение физической скорости. Если нужно задать и поворот, можно использовать `Set Actor Location and Rotation`. [Epic Games — Set Actor Location and Rotation](https://dev.epicgames.com/documentation/unreal-engine/API/Runtime/Engine/GameFramework/AActor/K2_SetActorLocationAndRotation?application_version=5.5)

Внизу графа есть отдельный вариант с `Arrow` и узлом `Teleport`. Стрелка задаёт выход относительно портала, поэтому выход перемещается вместе с ним. В `Dest Location` и `Dest Rotation` идут мировые положение и поворот стрелки. Чтобы попробовать эту ветку, поставьте `Teleport` после успешного Cast и подключите `As Character` к `Target` вместо значения `self`, которое видно на скриншоте. У этой ветки точка берётся из стрелки, поэтому проверка `Location to Move` ей не нужна. `Teleport` возвращает `false`, если актор не помещается в месте назначения. [Epic Games — Teleport](https://dev.epicgames.com/documentation/unreal-engine/BlueprintAPI/Transformation/Teleport)

Проверьте основной граф в Play. При приближении загорается подсветка. При входе с пустой ссылкой появляется подсказка. После назначения свободной точки персонаж переносится в неё. Если точка вне сферы, подсветка гаснет. Если портал переместился сам, проверьте провод от `As Character` к `Target`. Дальше включим `Sweep` у шара, чтобы он останавливался у стены и мог от неё отскочить.

### Зачем нужны кватернионы

Поворот стрелки на выходе из портала мы передаём как `Rotator`. В Blueprint это три угла в градусах — `Pitch` (наклон вверх и вниз), `Yaw` (поворот влево и вправо) и `Roll` (крен). Внутри `Transform` Unreal хранит тот же поворот как кватернион (`FQuat` в C++). [Epic Games — Rotator](https://dev.epicgames.com/documentation/unreal-engine/API/Runtime/Core/Math/TRotator?application_version=5.5) · [Epic Games — Transform](https://dev.epicgames.com/documentation/unreal-engine/API/Runtime/Core/Math/TTransform?application_version=5.5)

**Gimbal lock**, или шарнирный замок, возникает, когда две оси в представлении через три угла совмещаются. Например, при `Pitch = 90°` изменения `Yaw` и `Roll` действуют вокруг одной оси, и одна степень свободы теряется. Даниил Басманов показывает это на схемах. [«Кручу-верчу, запутать хочу: углы Эйлера и Gimbal lock» на Хабре](https://habr.com/ru/articles/183116/)

Кватернион можно представить как один поворот на заданный угол вокруг произвольной оси. Это удобно, когда нужно объединять повороты или плавно переходить от одной ориентации к другой: при вычислениях в кватернионах шарнирного замка нет. Для нашего портала достаточно взять `Rotator` с выхода `Get World Rotation` у стрелки. [Epic Games — кватернионы](https://dev.epicgames.com/documentation/unreal-engine/API/Runtime/Core/TQuat?application_version=5.8)

## Двигаем шар на Event Tick

1. Создайте Actor Blueprint **BP_Sphere**. Добавьте **Sphere Collision** и перетащите его на `DefaultSceneRoot`, чтобы сделать корневым. Внутрь поместите видимый **Static Mesh** сферы. Подгоните радиус коллизии под размер меша. На декоративном меше задайте `No Collision`.
2. На корневой сфере включите коллизию с ответом **Block** для стен и кубов. Для первого прогона подойдёт `BlockAllDynamic`. Оставьте `Simulate Physics` выключенным. Убедитесь, что стены тоже блокируют объект и имеют коллизию.
3. Добавьте **Speed** (`Float`, например 600) и **Direction** (`Vector`). В `BeginPlay` запишите в Direction результат `Get Actor Forward Vector`. Теперь старт задаёт поворот экземпляра.
4. В `Event Tick` умножьте `Direction × Speed × Delta Seconds` и передайте полученный вектор в `Delta Location` узла `Add Actor World Offset`. Включите **Sweep**.

Sweep проверяет путь **корневого компонента** шара и останавливает движение у препятствия. Разместите шар над полом так, чтобы он ничего не касался. Направьте его под углом к стене и нажмите Play. На этом шаге шар долетит до стены и остановится. [Epic Games — Add Actor World Offset](https://dev.epicgames.com/documentation/unreal-engine/API/Runtime/Engine/GameFramework/AActor/K2_AddActorWorldOffset?application_version=5.5)

### Зачем умножать на Delta Seconds

`Event Tick` у шара выполняется каждый кадр. Пин `Delta Seconds` показывает, сколько секунд прошло с предыдущего кадра. `Speed` задана в сантиметрах в секунду. Умножаем её на время кадра и получаем, на сколько сантиметров нужно сдвинуть шар.

Возьмём шар со скоростью **600 см/с** и посмотрим, как он летит по прямой без препятствий.

- **24 FPS.** Кадр длится примерно 42 мс, или 0,042 с. Точный шаг равен `600 × (1 / 24) = 25` см.
- **120 FPS.** Кадр длится примерно 8 мс, или 0,008 с. Точный шаг равен `600 × (1 / 120) = 5` см.

За секунду шар пройдёт **600 см** в обоих случаях. При 24 FPS он делает 24 шага по 25 см, а при 120 FPS — 120 шагов по 5 см. Если убрать `Delta Seconds` из формулы, шар будет сдвигаться на 600 см каждый кадр. При 24 FPS получится 14 400 см за секунду, а при 120 FPS — 72 000 см. Разница в пять раз.

От частоты кадров иногда зависело даже поведение, которое с движением не связано.

- В **Red Dead Online** на PC персонаж при высоком FPS худел быстрее задуманного. В сюжетном режиме при высоком FPS быстрее истощались ядра характеристик. [Примечания Rockstar к обновлению 1.14](https://support.rockstargames.com/articles/78njjHNb0mFdpy2mIJcqJU/red-dead-redemption-2-title-update-1-14-notes-ps4-xbox-one-pc-stadia)
- В **Dark Souls II** частота кадров влияла на износ оружия при ударах по телам поверженных противников и дружественным персонажам. При 60 FPS проблема была особенно заметна. [Анонс исправления в Steam](https://steamcommunity.com/app/236430/discussions/0/618459405727869821/?ctp=2&l=english)

## Отражаем шар от стены

После `Add Actor World Offset` подключите его `Sweep Hit Result` к `Break Hit Result`. Передайте **Blocking Hit** в `Branch`. На выходе True сохраните в Direction результат `Get Reflection Vector`, передав ему текущий Direction и **Impact Normal**. На занятии мы проверяли отскок от стены с выходом `Normal`. Здесь я беру `Impact Normal` — нормаль поверхности, в которую попал шар. Следующий Tick сдвинет шар уже в новом направлении. Если вы пробовали считать отражение и из `Event Hit`, оставьте один вызов на удар. [Epic Games — поля Hit Result](https://dev.epicgames.com/documentation/unreal-engine/API/Runtime/Engine/Engine/FHitResult?application_version=5.8)

Проверьте удар по прямой и по диагонали. Если шар проходит сквозь стену, проверьте Sweep, корень и ответы коллизии с обеих сторон. Если он дрожит у стены сразу после старта, проверьте, где расположен шар. При начальном пересечении `Initial Overlap` в Hit Result будет True. Начните со свободной точки и двух широких стен. [Epic Games — Get Reflection Vector](https://dev.epicgames.com/documentation/unreal-engine/BlueprintAPI/Math/Vector/GetReflectionVector)

## Куб теряет прочность от удара

1. Создайте **BP_Cube** с корневым **Static Mesh** куба. Оставьте блокирующую коллизию. Добавьте **Text Render** чуть выше куба, чтобы читать число в игре.
2. Создайте **Life** (`Integer`, начальное значение 3, `Instance Editable`). Сделайте функцию **UpdateLifeText**. В ней передайте Life, преобразованное через `To Text (Integer)`, в `Set Text` у компонента Text Render. Вызовите её из Construction Script, чтобы видеть настройки экземпляра на карте.
3. Добавьте **Event Hit** в Event Graph. Сначала временно выведите `Other` через `Get Display Name → Print String` и убедитесь, что куб получает удар от шара. При желании отфильтруйте попадания через `Cast To BP_Sphere` от `Other`. Событие придёт и при других блокирующих столкновениях, если их допускают настройки сцены.
4. При засчитанном попадании запишите `Life − 1` в Life и поставьте `Branch` с проверкой `Life <= 0`. По True вызовите `Destroy Actor` на самом кубе. По False вызовите `UpdateLifeText`.

Поставьте между стенами куб с Life = 3. После первого попадания должно появиться 2, после второго — 1, после третьего куб исчезнет. Если шар отскакивает, а число стоит на месте, проверьте, приходит ли `Event Hit` **в BP_Cube**, и вызван ли `Set Life`. В этой сцене удар создаёт движение с Sweep. Флаг `Simulation Generates Hit Events` относится к уведомлениям при физической симуляции. [Epic Games — Blueprint Events](https://dev.epicgames.com/documentation/en-us/unreal-engine/events-in-unreal-engine)

## Дочерний куб меняет материал

В Content Browser нажмите правой кнопкой на **BP_Cube** и выберите **Create Child Blueprint Class**. Назовите класс **BP_Cube_Child**. В его Event Graph добавьте переопределение `Event Hit`. На событии выберите **Add Call to Parent Function** и подключите `Parent: Hit`, передав ему данные с исходных пинов. Перед вызовом родителя поставьте `Set Material` на унаследованном Static Mesh, индекс 0, и выберите контрастный материал из проекта.

Поставьте два куба с Life = 3 на траектории шара. Оба теряют прочность, только дочерний меняет материал. Если у дочернего меняется цвет, а Life остаётся прежней, проверьте белый провод к `Parent: Hit`. [Моё видео о наследовании в Blueprint](https://youtu.be/Aa0PoQwDKMI)

## Дополнительно — Sequence и задержка

Дайте дочернему кубу столько жизней, чтобы он выдержал несколько ударов. В BeginPlay получите исходный материал через `Get Material` с индексом 0 и сохраните его в переменной. Подключите `Sequence` к `Event Hit`. Как думаете, когда куб потеряет жизнь?

- **Then 0** → поставить яркий материал → `Delay(1.0)` → вернуть исходный материал.
- **Then 1** → `Parent: Hit` с данными исходного события.

После удара цвет меняется и прочность уменьшается сразу. Спустя секунду возвращается исходный материал. А теперь перенесите вызов `Parent: Hit` из Then 1 в конец ветки с Delay. Видите, как потеря жизни тоже отложилась на секунду? Верните вызов в Then 1, чтобы куб терял жизнь в момент удара.

Теперь сравните `Delay` с `Retriggerable Delay`. Если два удара трудно воспроизвести, вынесите смену материала с задержкой в Custom Event `Flash`. Временно подключите в BeginPlay отдельную цепочку после сохранения материала: `Flash → Delay(0.5) → Flash`. Обычный Delay закончит отсчёт через секунду от первого вызова. Retriggerable Delay начнёт отсчёт заново на втором, поэтому цвет вернётся примерно через полторы секунды от первого вызова. После проверки уберите тестовые вызовы из BeginPlay. [Epic Games — Flow Control](https://dev.epicgames.com/documentation/unreal-engine/flow-control-in-unreal-engine) · [Delay](https://dev.epicgames.com/documentation/unreal-engine/BlueprintAPI/Utilities/FlowControl/Delay) · [Retriggerable Delay](https://dev.epicgames.com/documentation/unreal-engine/BlueprintAPI/Utilities/FlowControl/RetriggerableDelay)

## Почему Delay в цикле даёт один запуск

Временно соберите в Event Graph цепочку `ForLoop(0…2)`. Из `Loop Body` выведите Index в Print String, затем поставьте один общий `Delay(0.5)` и ещё один Print String с текстом «После паузы». На `Completed` цикла выведите «Цикл завершён».

Сразу появятся 0, 1, 2 и «Цикл завершён». Через полсекунды появится одно «После паузы». Три итерации доходят до одного узла Delay на одном экземпляре. При первом вызове Delay начинает отсчёт. Пока он идёт, узел игнорирует повторные вызовы. Проверьте порядок сообщений в Output Log. Для выпуска шаров с интервалом заведём таймер.

## Кто вызывает Custom Event

Движок сам вызывает `BeginPlay`, `Tick` и `Hit`. Событие `Spawn` мы объявляем сами через **Add Custom Event** в Event Graph. Красный узел — вход в его логику. Синий вызов `Spawn` можно найти по имени и подключить белым проводом, например из BeginPlay для одного пробного запуска. Если вызов ещё не появился в поиске, скомпилируйте Blueprint.

Чтобы запускать Spawn по таймеру, подключите **красный выход события** к красному входу `Event` узла `Set Timer by Event`. Так мы передаём таймеру ссылку на то, что он должен вызвать. Белая линия из BeginPlay запускает таймер. Само событие Spawn выполнится по истечении интервала.

## Спавнер выпускает шары по таймеру

1. Создайте **BP_BallSpawner**, добавьте компонент **Arrow**. Поставьте спавнер на карту и направьте стрелку к кубам. Оставьте вокруг точки старта место для сферы.
2. Сделайте Custom Event **Spawn**. От него вызовите `Spawn Actor from Class` с классом `BP_Sphere`. В Spawn Transform подайте `Get World Transform` стрелки. Оставьте масштаб стрелки и спавнера равным 1. В BeginPlay нового шара `Get Actor Forward Vector` возьмёт направление из этого поворота.
3. От `Return Value` спавна сделайте `Is Valid?`. Если шар создан, вызовите на нём `Set Life Span` со значением 10 секунд. Во второй ветке временно выведите сообщение о неудачном спавне и проверьте коллизию в точке старта.
4. В BeginPlay спавнера замените пробный прямой вызов Spawn на `Set Timer by Event`. Задайте **Time = 3**, включите **Looping** и подключите красный пин события Spawn. Сохраните **Return Value** в переменной типа `Timer Handle`.
5. Создайте Custom Event **StopSpawning**. Проведите из него белый провод к `Clear and Invalidate Timer by Handle` и передайте сохранённую переменную. Для проверки после сохранения Handle подключите `Delay(8.0) → StopSpawning`. Отсчёт задержки идёт одновременно с таймером.

Первый шар появится примерно через 3 секунды, второй — через 6. На восьмой секунде мы остановим таймер. Третьего шара уже не будет, а каждый из первых двух исчезнет через 10 секунд после своего появления. Если новый шар летит вдоль мировой оси после поворота стрелки, проверьте Spawn Transform и инициализацию Direction в самом шаре. [Epic Games — Using Timers](https://dev.epicgames.com/documentation/unreal-engine/using-timers?application_version=4.27)

**Set Life Span** здесь нужен для опыта с временными шарами. Если шар пригодится в другой механике, оставьте время жизни без ограничения. В [третьем уроке](/academy/unreal-for-programmers/03-framework-input) мяч исчезает при промахе, поэтому оставьте запуск без отсчёта на 10 секунд. [Epic Games — Set Life Span](https://dev.epicgames.com/documentation/unreal-engine/BlueprintAPI/Actor/SetLifeSpan)

## Дополнительно — сетка кубов и массив компонентов

Создайте **BP_Spawner** и задайте `AmountX`, `AmountY` и `Padding`. Для проверки возьмите 3, 3 и 150 см. В Construction Script сделайте два вложенных `ForLoop` от 0 до `AmountX − 1` и от 0 до `AmountY − 1`. При нуле по любой оси пропустите построение. Для каждой пары индексов вызовите `Add Static Mesh Component` с мешем куба и относительным положением `(X × Padding, Y × Padding, 0)`.

Очистите массив **Cubes** в начале построения. Добавляйте в него `Return Value` каждого Add Static Mesh Component через `Add`. Тип элемента — **Static Mesh Component Object Reference**. Для проверки на BeginPlay сделайте `ForEachLoop` по Cubes и назначьте всем компонентам один контрастный материал. Размер массива при настройках 3 × 3 должен быть 9. Это упражнение на компоненты одного Actor. Сетку из отдельных **BP_Cube** с собственной прочностью соберём в домашнем задании. [Epic Games — Construction Script](https://dev.epicgames.com/documentation/en-us/unreal-engine/construction-script-in-unreal-engine)

## Самостоятельная проверка

- Один шар летит в направлении старта и отскакивает от двух стен.
- Два куба с Life = 2 удаляются после двух попаданий каждый. Дочерний успевает показать смену материала на первом ударе.
- Поверните спавнер на четверть оборота и проверьте направление нового шара. После вызова StopSpawning новых шаров больше не появляется.
- Объясните своими словами, кто вызвал Spawn, почему ForLoop с Delay дал один отложенный вывод и почему у таймера появилось два запуска.

## Домашнее задание — поле разрушаемых кубов

1. **Мячик.** Сделайте Actor Blueprint **BP_Sphere**, который движется на Tick и отскакивает при блокирующем столкновении.
2. **Куб.** Сделайте **BP_Cube** с переменной Life (`Integer`, `Instance Editable`). При ударе мяча снимайте одну жизнь. При нуле удаляйте куб.
3. **Генератор поля.** Сделайте Actor Blueprint **BP_CubeField** и разместите его на сцене. Добавьте `AmountX`, `AmountY` и `Padding` с `Instance Editable`, чтобы задавать число кубов по двум осям и шаг между ними в Details. В BeginPlay пройдите по двум индексам вложенными `For Loop`. Для каждой клетки вычислите смещение `(X × Padding, Y × Padding, 0)`, преобразуйте его в мировую позицию через `Transform Location` с трансформацией генератора и вызовите `Spawn Actor from Class` с классом BP_Cube. При нуле по любой оси пропустите генерацию.
4. **Арена.** Огородите сцену четырьмя блокирующими стенами. Поставьте внутри генератор и несколько экземпляров мяча. Для первого прогона сделайте поле 3 × 2 и направьте по одному мячу вдоль каждого ряда. Подберите высоту и стартовую позицию так, чтобы мячи попадали в кубы и начинали движение со свободного места.

**Проверка.** При настройках 3 × 2 в Play появляется шесть кубов. Измените размер поля в Details и убедитесь, что после перезапуска число кубов соответствует настройкам. Шары остаются внутри арены. Попадание меняет Life только у задетого куба, а после нужного числа ударов куб исчезает. Дождитесь, пока мячи уничтожат всё поле.

**Со звёздочкой.** Меняйте цвет куба по оставшейся прочности или выпускайте новые мячи через **BP_BallSpawner**.

## Материалы для справки

- [Blueprint Events — Epic Games](https://dev.epicgames.com/documentation/en-us/unreal-engine/events-in-unreal-engine) — Tick, Delta Seconds, Hit и Overlap.
- [Flow Control — Epic Games](https://dev.epicgames.com/documentation/unreal-engine/flow-control-in-unreal-engine) — Branch, Sequence и циклы.
- [Using Timers — Epic Games](https://dev.epicgames.com/documentation/unreal-engine/using-timers?application_version=4.27) — запуск, повторение и остановка таймера.
- [Моё видео о наследовании в Blueprint](https://youtu.be/Aa0PoQwDKMI) — продолжение примера с дочерним классом.

## Авторство и материалы

Я собрал примеры для живого занятия и переработал их в шаги для самостоятельного повторения. Портал и граф подсветки собрал мой ученик, разбор и скриншоты публикуются с его разрешения. Граф телепорта я разместил на BlueprintUE. Редактор, встроенные примитивы и шаблон Third Person принадлежат Epic Games. Лицензия 0BSD относится к моим учебным Blueprint-примерам. [Общие условия материалов курса](/academy/unreal-for-programmers#авторство-и-материалы)

## Вопросы и помощь

Вопросы по механике можно оставить в моём [Telegram-канале](contact:telegram-community), а вопросы по наследованию — в [комментариях к видео](https://www.youtube.com/watch?v=Aa0PoQwDKMI).

Если нужна помощь с Blueprint или своим проектом, можно записаться ко мне на [личный менторинг](/mikhail/#mentoring).
