# RAFSAN-X2.0 10.6.0 — Ultimate Tools Pack

This update is additive: existing plugins and assets are retained. It adds 51 offline-first utility commands under `plugins/`, backed by `lib/ultimateTools.js`.

New commands (one command per line):

- `.date`
- `.time`
- `.today`
- `.tomorrow`
- `.yesterday`
- `.month`
- `.year`
- `.timestamp`
- `.unix`
- `.counttext`
- `.textwords`
- `.charcount`
- `.linecount`
- `.reverseword`
- `.uppercase`
- `.lowercase`
- `.titlecase`
- `.sentencecase`
- `.alternating`
- `.smallcaps`
- `.binary`
- `.decimal`
- `.hexadecimal`
- `.octal`
- `.roman`
- `.morse`
- `.unmorse`
- `.jsonpretty`
- `.jsonmin`
- `.urlencode2`
- `.sha256`
- `.sha1`
- `.md5`
- `.uuidgen`
- `.randomnumber`
- `.coinflip`
- `.pickone`
- `.shuffletext`
- `.sorttext`
- `.dedupe`
- `.palindrome`
- `.anagram`
- `.percentage`
- `.discount`
- `.average`
- `.median`
- `.factorial`
- `.fibonacci`
- `.primecheck`
- `.gcd`
- `.lcm`

Examples:
- `.randomnumber 1 100`
- `.pickone tea | coffee | juice`
- `.percentage 25 200`
- `.discount 1000 15`
- `.morse hello world`
- `.jsonpretty {"name":"Rafsan","active":true}`
- `.sha256 hello`
- `.primecheck 97`
- `.fibonacci 12`

The new tools are local/offline except for no external requests at all. Inputs are validated and output is capped to avoid oversized messages. Existing command names and aliases were checked for collisions; `textwords` is used rather than `wordcount` because the latter was already an alias in the existing plugin set.
