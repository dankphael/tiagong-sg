#!/bin/sh
# The acceptance gate for the printed look (section 7 of the redesign spec):
# builds this checkout, serves it on this computer with made-up people, and
# checks every page at 1280x800, 1440x900 and 390x844, and at 360 and 820
# with the Largest text. Results: .data/section7/results.md, pictures: .data/section7/pages
#
#   ./section7.sh                       everything, five browsers side by side
#   ./section7.sh -g "gate"             one part: gate, by hand, network, Largest
#   ./section7.sh -g "/dictionary "     one page
#   PART5_KEEP=1 ./section7.sh ...      reuse the last build
SUITE=section7 exec "$(dirname "$0")/part5.sh" "$@"
