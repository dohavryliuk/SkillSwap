# Project Portfolio: SkillSwap

Вебплатформа взаємного навчання та пошуку наставників за системою «банку годин» (1 година навчання = 1 кредит часу).

## Команда

| Учасник | Роль |
|---------|------|
| Гаврилюк Д. О. (група КМ-2305, ЧДТУ) | Project Lead / Full-Stack Developer / System Analyst |

## Репозиторій

- GitHub: https://github.com/dohavryliuk/SkillSwap
- CI Status: ![CI Badge](https://github.com/dohavryliuk/SkillSwap/actions/workflows/ci.yml/badge.svg)
- Actions: https://github.com/dohavryliuk/SkillSwap/actions

## Артефакти за лабораторними роботами

| ЛР | Тема | Документи / артефакти | Посилання |
|----|------|-----------------------|-----------|
| ЛР1 | Ідея та середовище | Бріф, Проєктне бачення, Специфікація v0.1, склад команди | [project_brief.md](project_brief.md), [vision_document.md](vision_document.md), [product_specification_v0_1.md](product_specification_v0_1.md), [team_composition.md](team_composition.md) |
| ЛР2 | Вимоги (SRS) | SRS, User Stories US-001…US-010, GitHub Issues | [SRS.docx](SRS.docx), [Issues](https://github.com/dohavryliuk/SkillSwap/issues) |
| ЛР3 | Планування (Agile) | GitHub Projects (Kanban) | [Projects](https://github.com/dohavryliuk/SkillSwap/projects) |
| ЛР4 | BPMN 2.0 | Діаграма процесу обміну навичками | [skillswap_bpmn.png](diagrams/skillswap_bpmn.png), [diargam.drawio](diagrams/diargam.drawio) |
| ЛР5 | Архітектура (UML) | Use Case, Class, Sequence (PlantUML) | [usecase.png](diagrams/usecase.png), [class.png](diagrams/class.png), [use_case.puml](diagrams/use_case.puml), [class.puml](diagrams/class.puml), [sequence_skill_exchange.puml](diagrams/sequence_skill_exchange.puml) |
| ЛР6 | Розробка (Git) | Реєстрація US-001, feature-гілки, Pull Requests, історія комітів | [src/](../src/), [Pull requests](https://github.com/dohavryliuk/SkillSwap/pulls), [Commits](https://github.com/dohavryliuk/SkillSwap/commits) |
| ЛР7 | Метрики та рефакторинг | Аналіз CC, Code Smells, SOLID; код до/після | [src/](../src/) (версія після рефакторингу) |
| ЛР8 | Тестування | Тест-план (14 тест-кейсів), 23 unit-тести (Jest, покриття ≥ 60%) | [tests/](../tests/), [jest.config.js](../jest.config.js) |
| ЛР9 | CI/CD | GitHub Actions workflow, status badge | [ci.yml](../.github/workflows/ci.yml) |

## Ключові рішення проєкту

- **Банк годин як транзакційна модель.** Стартовий бонус 2 год при реєстрації, резервування годин під час бронювання, атомарний переказ після підтвердження заняття. Інваріант NFR-01 (баланс не може бути від'ємним) перевіряється в доменній моделі `User`.
- **SOLID-рефакторинг модуля реєстрації (ЛР7).** Валідація винесена в декларативні правила (OCP), залежності сервісу (репозиторій, хешер паролів, JWT) передаються ззовні (DIP), усі «магічні» значення зібрано в `src/config/constants.js`.
- **Тестованість через ін'єкцію залежностей.** Бізнес-логіка (`authService`) тестується з моками без реальної БД; помилки СУБД (`23505`, `SQLITE_CONSTRAINT`) ізольовано у `mapDbError`.
- **CI на кожен push та PR.** GitHub Actions запускає `npm ci` і `npm run test:coverage`; падіння тесту або покриття нижче 60 % блокує зелений статус.

## Використання ШІ у проєкті

- ЛР1–ЛР4: ШІ-асистенти для структурування брифу, формулювання User Stories та підготовки опису BPMN-процесу.
- ЛР5: генерація PlantUML-коду діаграм Use Case, Class, Sequence із подальшою ручною перевіркою відповідності SRS.
- ЛР6: Copilot / ШІ-асистент для code review Pull Request.
- ЛР7: аналіз метрик і code smells із порівнянням з ручним аналізом, підказки щодо рефакторингу.
- ЛР8: генерація частини тест-кейсів і unit-тестів (4 + 3 тести) з критичним аудитом кожного `expect`.
- ЛР9: шаблон CI workflow згенеровано за промптом з методички та перевірено вручну (версії actions, команда тестів, шлях до звіту покриття).
