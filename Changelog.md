# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Changed

- Migrated TCL Brasil E2E suite from Cypress to Playwright + TypeScript (POM)
- Replaced Cypress custom commands with typed Page Objects under `pages/`
- Added environment config (`qa` / `staging` / `production`) and viewport projects
- Added Comparador specs for Sprint 10755 (TB-134, TB-207, TB-208, TB-209, TB-240, TB-217, TB-227)
- Added Jira→GitHub scaffold workflow, Playwright CI, and production smoke schedule
- Updated CI workflows for Playwright smoke and regression runs

## [0.1.0] - 2025-08-26

### Fixed

- fixed husky files to use LF instead of CRLF
- fix changelog name to uppercase

### Changed

- ran eslint that change many files to remove or add blank line

### Added

- added .editorconfig to handle file configuration
- [JIRA-ID] Initial release
- [JIRA-ID] Changelog.md
- DevSecops general configuration
