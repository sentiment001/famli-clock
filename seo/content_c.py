# -*- coding: utf-8 -*-
"""Content for /private-plan-declaration-of-intent and /deadlines-2027."""

from build import S, src, money, money0
from content_a import wex, basis, cap_on


def build(ex):
    E5 = ex["E5_doi"]
    E1 = ex["E1_small"]
    pages = []

    # ======================================= /private-plan-declaration-of-intent
    body = """
<p class="note"><b>Updated 12 December 2026.</b> The Declaration of Intent window ran from
1 September to 15 November 2026, and it has closed. %(src_pp)s This page now covers the next
step, the private plan application.</p>

<h2>The private plan application</h2>
<p>Applications become available in summer 2027 and are due <b>1 October 2027</b>. %(src_pp)s</p>
<p>An accepted Declaration of Intent is not the application. The Department says employers
with an accepted Declaration must still apply in summer 2027. If you missed the window, you can
still apply once applications become available. %(src_pp)s</p>
<p>If you registered but did not submit a Declaration, you are on the State Plan and you remit
contributions to the State from April 2027. %(src_pp)s</p>

<h2>What the Declaration of Intent was</h2>
<p>An employer planning a private plan that wanted to keep its 2027 contributions in escrow,
rather than remit them to the State, had to file a Declaration of Intent with the Maryland
Department of Labor during the 2026 window. It was not the private plan application, which comes in
summer 2027. %(src_pp)s</p>

<h2>A private plan does not save you money in 2027</h2>
<p>This is the sentence most employers have not heard, and it changes the decision.</p>
<p>If your Declaration was accepted you still collect the same contributions from 1 January
2027. You hold them in escrow instead of remitting them to the State. The cash cost is
identical; only the destination changes. %(src_310A1d)s</p>
<p>A 25-person employer on a $1.75m Maryland payroll collects %(e5_total)s during 2027 either
way. With a private plan that money sits in escrow rather than going to Annapolis.</p>
<p>And the escrow has an expiry on it: all Declarations of Intent lapse on <b>31 December
2027</b>. %(src_310A5)s If your plan is not approved by the date the Secretary announces, the
escrowed money goes to the State with interest and penalties. %(src_310A1h)s</p>

<h2>What a private plan has to be</h2>
<p>A private plan must provide <b>the same level of benefits and service as the State Plan, or
better</b>. %(src_pp)s Carriers set their own premiums and may charge an employer more than
the State Plan would have. Two things are fixed: a carrier cannot cause more than 0.45 percent
to be withheld from employees, %(src_pp)s and the annual application fee runs from $100 to
$1,000 by headcount. %(src_305F)s Approval lasts one year and the fee is annual.</p>
<div class="tblwrap">
<table class="tbl">
<caption>Annual private plan application fee, by employer size</caption>
<thead><tr><th>Employees</th><th class="num">Fee</th></tr></thead>
<tbody>
<tr><th>1 to 14</th><td class="num">$100</td></tr>
<tr><th>15 to 49</th><td class="num">$250</td></tr>
<tr><th>50 to 199</th><td class="num">$500</td></tr>
<tr><th>200 to 499</th><td class="num">$600</td></tr>
<tr><th>500 to 999</th><td class="num">$750</td></tr>
<tr><th>1,000 or more</th><td class="num">$1,000</td></tr>
<tr class="total"><th>Self-insured plan</th><td class="num">$1,000</td></tr>
</tbody>
</table>
</div>

<h2>Self-insuring, and the door that has already closed</h2>
<p>Self-insurance requires <b>50 or more employees</b>. There was an
exception for smaller employers, but it needed a FAMLI-compliant plan already in effect by
<b>31 July 2026</b>, and that date has passed. %(src_305K)s If you have fewer than 50
employees and did not already have a compliant plan in place by the end of July, a commercial
plan through a carrier is the route open to you.</p>

<h2>If you missed 15 November 2026</h2>
<p>Nothing breaks. You are on the State Plan for 2027, your contributions start on 1 January
2027 exactly as they would have anyway, and your 2027 cash cost is unchanged. You can still
apply for a private plan when applications become available in summer 2027.</p>
<p>The thing you lose is a year of holding your own money and a year of setting your own plan
terms. For most employers under 50 staff that is not the emergency it sounds like. For an
employer that was going to buy a carrier plan regardless, it is a real cost of a missed
deadline.</p>
""" % {
        "src_pp": src("Maryland Department of Labor, private plans", S["privatePlans"]),
        "src_310A1d": src("COMAR 09.42.03.10A(1)(d)", S["comar"]),
        "src_310A5": src("COMAR 09.42.03.10A(5)", S["comar"]),
        "src_310A1h": src("COMAR 09.42.03.10A(1)(h)", S["comar"]),
        "src_305F": src("COMAR 09.42.03.05F", S["comar"]),
        "src_305K": src("COMAR 09.42.03.05K", S["comar"]),
        "e5_total": money(E5["annual_total"]),
    }

    pages.append(dict(
        path="/private-plan-declaration-of-intent",
        title="Maryland FAMLI Private Plan Application: Due 1 October 2027",
        description=("The Maryland FAMLI Declaration of Intent window closed on 15 November 2026. "
                     "Private plan applications become available in summer 2027 and are due 1 "
                     "October 2027. What that means for your 2027 cost."),
        og_desc=("The Declaration of Intent window has closed. Private plan applications are due 1 "
                 "October 2027, and an approved private plan does not reduce your 2027 cash cost."),
        h1="Maryland FAMLI private plans: the 1 October 2027 application",
        lede=("Maryland FAMLI private plan applications are due <b>1 October 2027</b> and "
              "become available in summer 2027. If you missed the Declaration of Intent window, "
              "you can still apply."),
        breadcrumb_name="Private plan application",
        tool_text=("The calculator works out your 2027 contributions and the FAMLI dates that apply "
                   "to you."),
        body=body,
        faq=[
            ("When is the Maryland FAMLI private plan application due?",
             "1 October 2027. Applications become available in summer 2027. The Declaration of "
             "Intent window ran from 1 September to 15 November 2026 and has closed.",
             "<b>1 October 2027</b>. Applications become available in summer 2027. The Declaration "
             "of Intent window ran from 1 September to 15 November 2026 and has closed."),
            ("Does a private FAMLI plan save money in 2027?",
             "No. If the Declaration is accepted the employer still collects the same contributions "
             "from 1 January 2027 and holds them in escrow instead of remitting them to the State. "
             "The cash cost is identical; only the destination changes.",
             "No. You still collect the same contributions from 1 January 2027 and hold them in "
             "<b>escrow</b> instead of remitting them. The cash cost is identical; only the "
             "destination changes."),
            ("Does an accepted Declaration of Intent mean my private plan is approved?",
             "No. The Declaration was not the application. Employers with an accepted Declaration "
             "must still apply for a private plan in summer 2027, and applications are due 1 "
             "October 2027.",
             "No. The Declaration was not the application. Employers with an accepted Declaration "
             "must still apply in summer 2027, and applications are due <b>1 October 2027</b>."),
            ("Can a small Maryland employer self-insure its FAMLI plan?",
             "Self-insurance requires 50 or more employees. An exception for "
             "smaller employers required a FAMLI-compliant plan already in effect by 31 July 2026, "
             "which has passed. A commercial plan through a carrier is the remaining route.",
             "Only with 50 or more employees. The exception for smaller "
             "employers needed a compliant plan already in effect by <b>31 July 2026</b>, which has "
             "passed. A carrier plan is the remaining route."),
            ("What happens if I missed the 15 November 2026 Declaration of Intent deadline?",
             "You are on the State Plan for 2027. Contributions start 1 January 2027 either way and "
             "the 2027 cash cost is unchanged. You can still apply for a private plan when "
             "applications become available in summer 2027. They are due 1 October 2027.",
             "You are on the State Plan for 2027. Contributions start 1 January 2027 either way and "
             "your 2027 cash cost is unchanged. You can still apply when applications become "
             "available in summer 2027. They are due 1 October 2027."),
        ],
        sources=[
            ("Maryland Department of Labor, Understand Your Plan", S["privatePlans"]),
            ("COMAR 09.42.03, private employer plans", S["comar"]),
        ],
        related=[
            ("/deadlines-2027", "Every 2027 deadline",
             "where the Declaration sits in the wider calendar"),
            ("/registration", "Registration",
             "nothing else moves until it is done"),
            ("/contribution-rate-2027", "The 2027 rate",
             "the amount you escrow is the amount you would have remitted"),
        ],
        cta_intro="What a 30 minute call with our AI engineers does for you:",
        cta_bullets=[
            "<b>The application, planned backwards.</b> Applications are due 1 October 2027. We "
            "map the steps against where you are now.",
            "<b>Escrow you can actually account for.</b> An accepted Declaration means holding contributions "
            "rather than remitting them, every pay period, reconciled every quarter.",
            "<b>The rest of the calendar, not just this deadline.</b> The Declaration expires 31 "
            "December 2027 and the plan application is due 1 October 2027. Both are easy to lose.",
        ],
    ))

    # ============================================================ /deadlines-2027
    body = """
<h2>The whole calendar, in order</h2>
<p>Registration has no deadline and everything else waits on it, so it sits at the top of the
list rather than in a date slot.</p>
<div class="tblwrap">
<table class="tbl">
<caption>Maryland FAMLI dates, from 2026 to the first benefit claims</caption>
<thead><tr><th>Date</th><th>What is due</th><th>Notes</th></tr></thead>
<tbody>
<tr><th>Open now, no deadline</th><td>Register the employer with FAMLI</td>
<td>Required at one Maryland employee. Nothing else can happen until it is done.</td></tr>
<tr><th>Tue 1 Sep to Sun 15 Nov 2026</th><td>Declaration of Intent, private plans only</td>
<td>The window has closed.</td></tr>
<tr><th>%(ssa_day)s</th><td>SSA published the %(cap_year)d Social Security wage cap</td>
<td>Not a duty. Every figure on this site uses it from that day.</td></tr>
<tr><th>Wed 21 Oct 2026</th><td>Submit the Declaration early enough to survive a rejection</td>
<td>Passed. It was 15 business days before the deadline, which is FAMLI's decision window.</td></tr>
<tr><th>December 2026, employer-specific</th><td>Written notice to employees before withholding</td>
<td>At least one full pay period before your first 2027 pay date. Your date depends on your
payroll frequency.</td></tr>
<tr><th>Fri 1 Jan 2027</th><td>Withholding starts</td>
<td>Contributions are due on wages <em>paid</em> from this date.</td></tr>
<tr><th>Fri 30 Apr 2027</th><td>First quarterly report and payment, Q1 wages</td>
<td>Covers wages paid 1 January to 31 March 2027.</td></tr>
<tr><th>Fri 2 Jul 2027</th><td>Six months before benefits commence notice</td>
<td>The nominal date, 3 July 2027, is a Saturday. Notices move earlier, not later.</td></tr>
<tr><th>Sat 31 Jul 2027</th><td>Q2 report and payment</td>
<td>A Saturday, so the payment moves to the next business day, Monday 2 August 2027.</td></tr>
<tr><th>Fri 1 Oct 2027</th><td>Private plan application due</td>
<td>Applications open in summer 2027. Private plan employers only.</td></tr>
<tr><th>Sun 31 Oct 2027</th><td>Q3 report and payment</td>
<td>A Sunday, so the payment moves to Monday 1 November 2027.</td></tr>
<tr><th>Mon 1 Nov 2027</th><td>The Secretary must set the 2028 contribution rate</td>
<td>Not a duty. The statute caps the rate at 1.2 percent.</td></tr>
<tr><th>Fri 31 Dec 2027</th><td>All Declarations of Intent expire</td>
<td>If the plan is not approved by the date the Secretary announces, the escrow goes to the State with interest and penalties.</td></tr>
<tr><th>January 2028</th><td>Benefits begin</td>
<td>Employees can start claiming. The first claims land Monday 3 January 2028.</td></tr>
<tr><th>Mon 31 Jan 2028</th><td>Q4 2027 report and payment</td>
<td>Covers wages paid 1 October to 31 December 2027.</td></tr>
</tbody>
</table>
</div>

<h2>The quarterly rhythm, once it starts</h2>
<p>Reports and payments are quarterly, due at the end of the month following each quarter.
%(src_08)s</p>
<div class="tblwrap">
<table class="tbl">
<caption>Quarterly wage report and contribution payment dates</caption>
<thead><tr><th>Wages paid</th><th>Report and payment due</th><th>Falls on</th></tr></thead>
<tbody>
<tr><th>1 January to 31 March</th><td>30 April</td><td>Friday in 2027</td></tr>
<tr><th>1 April to 30 June</th><td>31 July</td><td>Saturday in 2027, so Monday 2 August</td></tr>
<tr><th>1 July to 30 September</th><td>31 October</td><td>Sunday in 2027, so Monday 1 November</td></tr>
<tr><th>1 October to 31 December</th><td>31 January</td><td>Monday in 2028</td></tr>
</tbody>
</table>
</div>
<p>Where a <b>payment</b> date falls at a weekend it moves to the next business day. <b>Notice</b>
dates get no such relief and move earlier instead. %(src_08E)s That asymmetry is small and it
catches people, which is why the calculator computes both rather than printing a generic
calendar.</p>

<h2>What happens if you pay late</h2>
<p>Interest runs at <b>1.5 percent a month, or part of a month</b>, on the unpaid amount.
%(src_09A)s The Secretary may also assess a penalty of up to <b>twice the contributions</b>
owed and order an audit of your next fiscal year. %(src_903)s</p>
<p>The bigger exposure is usually not the late payment. It is the deemed election: an employer
that fails to make the deduction is considered to have elected to pay the employee's portion
for each pay period it missed, and cannot recover it from a later cycle. %(src_07A)s</p>

<h2>2027 is a collection year, not a benefits year</h2>
<p>Contributions run for a full twelve months before any employee can claim anything. That gap
is deliberate, and it means the first year of FAMLI is, from an employer's point of view,
entirely administrative: register, notify, withhold, report, pay, four times.</p>
<p>The employee-facing half of the program starts in January 2028, and that is when the
questions change from &ldquo;what does this cost&rdquo; to &ldquo;how do I handle a claim&rdquo;.</p>

<h2>A worked example, so the dates carry a number</h2>
%(wex1)s
""" % {
        "ssa_day": cap_on(ex["_meta"], weekday=True),
        "cap_year": ex["_meta"]["wage_cap_year"],
        "src_08": src("COMAR 09.42.02.08", S["comar"]),
        "src_08E": src("COMAR 09.42.02.08E", S["comar"]),
        "src_09A": src("COMAR 09.42.02.09A", S["comar"]),
        "src_903": src("LE 8.3-903", S["penalties"]),
        "src_07A": src("COMAR 09.42.02.07A", S["comar"]),
        "wex1": wex(
            "A 12-person Maryland employer through the 2027 calendar",
            [("Employees working in Maryland", "12"),
             ("Total employees under one EIN", "12"),
             ("Annual Maryland payroll", money0(E1["input"]["md_payroll"] * 100)),
             ("Payroll frequency", "Every two weeks")],
            [("Notice due, safe default with no first pay date given", "1 December 2026", False),
             ("Withholding starts", "Friday 1 January 2027", False),
             ("Q1 payment, due Friday 30 April 2027", money(E1["q1_payment"]), False),
             ("Q2 payment, due Monday 2 August 2027", money(E1["quarters"][1]["due_cents"]), False),
             ("Q3 payment, due Monday 1 November 2027", money(E1["quarters"][2]["due_cents"]), False),
             ("Q4 payment, due Monday 31 January 2028", money(E1["quarters"][3]["due_cents"]), False),
             ("Total remitted for 2027", money(E1["annual_total"]), True)],
            basis(ex["_meta"])),
    }

    pages.append(dict(
        path="/deadlines-2027",
        title="Maryland FAMLI Deadlines 2027: Withholding, Quarterly Filing, First Payment",
        description=("Every Maryland FAMLI date from the 15 November 2026 Declaration of Intent to "
                     "the first benefit claims in January 2028, with the quarterly report and "
                     "payment dates and what late payment costs."),
        og_desc=("Withholding starts 1 January 2027, the first payment is due 30 April 2027, and "
                 "benefits begin January 2028. Every date in between, with the weekend rules."),
        h1="Every Maryland FAMLI deadline for 2027",
        lede=("Maryland FAMLI withholding starts on wages paid from <b>1 January 2027</b>. The "
              "first quarterly report and payment, covering January to March, is due <b>30 April "
              "2027</b>. Benefits begin in January 2028, so 2027 is a collection year with no "
              "claims in it."),
        breadcrumb_name="Deadlines 2027",
        tool_text=("The calculator returns your own dated list, including the notice date derived "
                   "from your payroll frequency, and marks which one is next."),
        body=body,
        faq=[
            ("When do Maryland FAMLI contributions start?",
             "Contributions are due on wages paid from 1 January 2027. Benefits do not begin until "
             "January 2028, so the first year is collection only.",
             "On wages <b>paid from 1 January 2027</b>. Benefits do not begin until January 2028, "
             "so the first year is collection only."),
            ("When is the first Maryland FAMLI payment due?",
             "30 April 2027, covering wages paid 1 January to 31 March 2027. Reports and payments "
             "are quarterly after that: 31 July, 31 October and 31 January.",
             "<b>30 April 2027</b>, covering wages paid 1 January to 31 March 2027. Quarterly after "
             "that: 31 July, 31 October and 31 January."),
            ("What if a Maryland FAMLI payment date falls on a weekend?",
             "A payment date that falls at a weekend moves to the next business day. Notice dates "
             "get no such relief and move earlier instead. In 2027 that puts the Q2 payment on 2 "
             "August and the Q3 payment on 1 November.",
             "A <b>payment</b> date at a weekend moves to the next business day. A <b>notice</b> "
             "date moves earlier instead. In 2027 that puts Q2 on 2 August and Q3 on 1 November."),
            ("What happens if a Maryland employer pays FAMLI contributions late?",
             "Interest runs at 1.5 percent a month or part of a month on the unpaid amount, and the "
             "Secretary may assess a penalty of up to twice the contributions owed and order an "
             "audit of the next fiscal year.",
             "Interest runs at <b>1.5 percent a month or part of a month</b> on the unpaid amount, "
             "and the Secretary may assess a penalty of up to twice the contributions owed and "
             "order an audit of your next fiscal year."),
        ],
        sources=[
            ("COMAR 09.42.02, contributions, reporting and delinquency", S["comar"]),
            ("Maryland Department of Labor, Make Contributions", S["contributions"]),
            ("Labor and Employment Article &sect;8.3-903, penalties", S["penalties"]),
            ("Maryland Department of Labor, private plans", S["privatePlans"]),
        ],
        related=[
            ("/employee-notice", "The written notice",
             "the one date on this list that is yours alone"),
            ("/private-plan-declaration-of-intent", "The Declaration of Intent",
             "the window has closed, and private plan applications are due 1 October 2027"),
            ("/payroll-providers", "Payroll bureaus and bookkeepers",
             "the same calendar, multiplied by every client"),
        ],
        cta_intro="What a 30 minute call with our AI engineers does for you:",
        cta_bullets=[
            "<b>The rest of the calendar, not just this deadline.</b> FAMLI is one line on a "
            "compliance calendar you keep by hand. The same build watches the others and tells you "
            "when one moves.",
            "<b>Dates that recompute themselves.</b> Weekend shifts, notice dates that move earlier, "
            "a wage cap that changes every October. Static reminders go stale; a build does not.",
            "<b>Your actual payroll file, not a typed estimate.</b> Every employee read "
            "individually, so the wage cap lands per person and the number you hand your CFO is the "
            "real one.",
        ],
    ))

    return pages
