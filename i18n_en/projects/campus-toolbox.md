## Background

Course notices, competition announcements and lecture previews are scattered across several sites and official accounts, so important ones get missed. I wrote a small tool that scrapes and aggregates them into one page every day.

## Implementation Notes

- Node.js scheduled scraper with per-source parsing rules
- SQLite for history, deduplication by title
- Simple web page with keyword subscriptions and read markers
- Runs daily at 8:00 via crontab

## Next Steps

- Add email / WeChat push
- Move parsing rules into config files to make new sources easy to add
