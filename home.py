"""The home page. Everything on it is assembled here and rendered last by build.py,
so it can use the finished projects, notes and resources."""
from layout import *
from services_content import GROUPS, SERVICES

LAPTOPS = '''    <div class="lp-stage">
      <figure class="laptop is-active" data-lp="pbi" aria-label="Animated laptop showing a Power BI style dashboard with invented data">
        <div class="lp-screen"><div class="lp-display pbi">
          <div class="pbi-top"><span class="pbi-logo"></span><b>EPI Overview</b><em>Sample data</em></div>
          <div class="pbi-kpis"><div><span>Doses</span><b data-to="1284">0</b></div><div><span>Coverage</span><b data-to="74" data-suf="%">0</b></div><div><span>Facilities</span><b data-to="14">0</b></div></div>
          <div class="pbi-body"><div class="pbi-bars"><i style="--h:42%;--i:0"></i><i style="--h:55%;--i:1"></i><i style="--h:49%;--i:2"></i><i style="--h:63%;--i:3"></i><i style="--h:71%;--i:4"></i><i style="--h:68%;--i:5"></i><i style="--h:79%;--i:6"></i><i style="--h:86%;--i:7"></i></div>
          <svg class="pbi-donut" viewBox="0 0 42 42"><circle cx="21" cy="21" r="15.9" class="dn-bg"/><circle cx="21" cy="21" r="15.9" class="dn" pathLength="100"/><text x="21" y="24" text-anchor="middle">74%</text></svg></div>
        </div></div>
        <div class="lp-base"><span></span></div>
        <figcaption>Power BI: monthly coverage dashboard</figcaption>
      </figure>
      <figure class="laptop" data-lp="xls" aria-label="Animated laptop showing an Excel stock sheet with a formula being typed">
        <div class="lp-screen"><div class="lp-display xls">
          <div class="xls-top"><span class="xls-logo">X</span><b>stock-tracker.xlsx</b></div>
          <div class="xls-fx"><span>fx</span><code class="typer" data-text="=IF(I5<Settings!B3,&quot;REORDER&quot;,&quot;OK&quot;)"></code></div>
          <table class="xls-grid"><tr><th></th><th>A</th><th>B</th><th>C</th><th>D</th></tr>
            <tr><th>1</th><td>Item</td><td>Closing</td><td>Months</td><td>Status</td></tr>
            <tr><th>2</th><td>ORS</td><td>680</td><td>2.7</td><td><span class="xst ok">OK</span></td></tr>
            <tr><th>3</th><td>Paracetamol</td><td>800</td><td>1.0</td><td><span class="xst bad">REORDER</span></td></tr>
            <tr><th>4</th><td>Gloves</td><td>80</td><td>8.0</td><td><span class="xst warn">OVERSTOCK</span></td></tr>
            <tr><th>5</th><td>Zinc</td><td>120</td><td>1.5</td><td class="xls-sel"><span class="xst bad late">REORDER</span></td></tr></table>
        </div></div>
        <div class="lp-base"><span></span></div>
        <figcaption>Excel: stock tracker with automatic flags</figcaption>
      </figure>
      <figure class="laptop" data-lp="py" aria-label="Animated laptop showing Python code being typed and a chart appearing">
        <div class="lp-screen"><div class="lp-display py">
          <div class="py-top"><i></i><i></i><i></i><b>clean_epi.py</b></div>
          <pre class="py-code"><code class="typer" data-text="import pandas as pd
df = pd.read_csv(&quot;epi_export.csv&quot;)
df = df.drop_duplicates(&quot;record_id&quot;)
bad = df[df.dose3_date < df.dose1_date]
print(len(bad), &quot;dose order issues&quot;)
df.groupby(&quot;month&quot;).doses.sum().plot()"></code></pre>
          <div class="py-out"><span>&gt;&gt;&gt; 12 dose order issues</span><svg viewBox="0 0 120 40"><polyline points="0,34 17,30 34,31 51,22 68,18 85,20 102,10 120,6" class="py-line" pathLength="1"/></svg></div>
        </div></div>
        <div class="lp-base"><span></span></div>
        <figcaption>Python: cleaning an export and plotting it</figcaption>
      </figure>
    </div>'''

STORY = [
    ('Records come in from the field',
     'Nurses, health workers and front desks write things down on phones and on paper. Some entries are doubled, late or wrong.',
     '240 records received'),
    ('Every record gets checked',
     'Duplicates, missing details and impossible dates are flagged before they can reach a report.',
     '24 flagged for checking'),
    ('Clean data goes into one system',
     'Each record has one place, one ID and one owner, so everyone works from the same numbers.',
     '12 duplicates removed, 12 corrected'),
    ('The report shows what to do next',
     'A manager can see which area is falling behind and act this week instead of next quarter.',
     '1 of 8 areas needs a visit'),
]


def rise(text):
    """Headline words that rise into place on load."""
    return ' '.join('<span class="hw"><span style="--w:%d">%s</span></span>' % (k, w) for k, w in enumerate(text.split()))


def group_rows():
    out = ''
    for g in GROUPS:
        links = ''.join('<li><a href="service-%s.html">%s</a></li>' % (sv['key'], esc(sv['title'])) for sv in SERVICES if sv['group'] == g['key'])
        out += (f'''<article class="do-row" id="do-{g['key']}">
  <div class="do-text"><h3>{esc(g['title'])}</h3><p>{esc(g['blurb'])}</p></div>
  <ul class="do-links">{links}</ul>
  <figure class="do-img"><img src="images/{g['img']}-800.webp" alt="" width="800" height="500" loading="lazy"><figcaption>{esc(g['cap'])}</figcaption></figure>
</article>''')
    return out


def showcase(by, status_pill, order):
    big, *two = order[:3]
    def shot(c, img, label):
        return (f'''<a class="show-media" href="{c['slug']}.html" tabindex="-1" aria-hidden="true"><img src="images/cases/{img}.webp" alt="" width="1600" height="1000" loading="lazy"></a><p class="show-cap">{label}</p>''')
    c = by[big[0]]
    html = f'''<article class="show show-big">{shot(c, big[1], big[2])}
  <div class="show-text"><h3><a href="{c['slug']}.html">{esc(c['title'])}</a></h3><p>{esc(c['short'])}</p>
  <dl class="show-facts">{''.join('<div><dt>%s</dt><dd>%s</dd></div>' % (esc(a), esc(b)) for a, b in c['glance'][:3])}</dl>
  <a class="btn" href="{c['slug']}.html">Read the case study</a></div></article>'''
    html += '<div class="show-two">' + ''.join(
        f'''<article class="show">{shot(by[k], img, lab)}<div class="show-text"><h3><a href="{k}.html">{esc(by[k]['title'])}</a></h3><p>{esc(by[k]['short'])}</p></div></article>''' for k, img, lab in two) + '</div>'
    rows = ''.join('<li><a href="%s.html"><b>%s</b><span>%s</span>%s</a></li>' % (k, esc(by[k]['title']), esc(by[k]['short']), status_pill(by[k])) for k in order[3:])
    return html + '<ul class="work-list">%s</ul>' % rows


def body(by, status_pill, notes, resources, kit, partners, notes_total, cases_total):
    show = [('case-growth-centre', 'case-growth-centre/01-today-screen', 'Real screen, invented student data'),
            ('case-epi-dashboard', 'case-epi-dashboard/01-management-overview', 'Design mockup, sample data'),
            ('case-chw-card-studio', 'case-chw-card-studio/01-card-and-qr-verification', 'Design mockup, sample data'),
            'case-survey123', 'case-epi-data-audit', 'case-edu360']
    steps = ''.join('<li class="rec-step" data-step="%d"><div><h3>%s</h3><p>%s</p></div></li>' % (k, esc(t), esc(d)) for k, (t, d, _) in enumerate(STORY))
    caps = '|'.join(c for _, _, c in STORY)
    res = ''.join('<li><a href="downloads/%s" download><b>%s</b><span>%s, %s</span></a></li>' % (r['file'], esc(r['title']), r['type'], r['size']) for r in resources)
    nts = ''.join('<li><a href="%s"><b>%s</b><span>%s, %d min read</span></a></li>' % (n['fn'], esc(n['title']), esc(n['category']), n['mins']) for n in notes)
    return f'''<section class="hero hx">
  <div class="wrap hx-in">
    <div class="hx-copy">
      <h1 data-i18n="hero.h1">{rise('I help health programmes turn field data into decisions.')}</h1>
      <p class="lede" data-i18n="hero.lede">I am Alhaji, a Data Officer and M&amp;E specialist in Bo, Sierra Leone. I also build the software, websites and IT setups that keep schools, clinics and businesses running.</p>
      <div class="actions">
        <a class="btn btn-primary" href="portfolio.html" data-i18n="hero.projects">See my work</a>
        <a class="btn" href="services.html">What I can do for you</a>
      </div>
      <p class="hx-now"><span class="hx-dot" aria-hidden="true"></span>Available for contracts, consulting and roles. <a href="{CV_ASK}" target="_blank" rel="noopener" data-i18n="hero.cv">Request my CV</a></p>
    </div>
    <figure class="hx-photo">
      <picture><source type="image/webp" srcset="images/hero-portrait.webp"><img class="hero-portrait" src="images/hero-portrait.jpg" width="720" height="924" alt="Alhaji Ibrahim Mehemoh, Data Officer and M&amp;E specialist in Bo, Sierra Leone" fetchpriority="high"></picture>
      <figcaption>Bo, Sierra Leone, <time id="boClock">GMT</time></figcaption>
    </figure>
  </div>
  <div class="wrap">{partners}</div>
</section>

<section class="rec" id="how" aria-labelledby="rec-h">
  <div class="wrap rec-in">
    <div class="rec-copy">
      <h2 id="rec-h">What happens to a record</h2>
      <ol class="rec-steps">{steps}</ol>
    </div>
    <div class="rec-stage" aria-hidden="true">
      <canvas id="storyCanvas" data-caps="{esc(caps)}"></canvas>
      <p class="rec-cap"><b id="storyCap">{esc(STORY[0][2])}</b><span>Illustration. Each dot is one made-up record.</span></p>
    </div>
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="section-head"><h2>What I do</h2><p>Four kinds of work, one person to talk to.</p></div>
    <div class="do">{group_rows()}</div>
  </div>
</section>

<section class="section band-sheet">
  <div class="wrap">
    <div class="section-head"><h2>Selected work</h2><p>Real programme data stays with the organisation, so every screen here uses invented or sample data.</p></div>
    {showcase(by, status_pill, show)}
    <p class="after"><a class="btn" href="portfolio.html">See all {cases_total} projects</a></p>
  </div>
</section>

<section class="section tools" id="tools-in-action">
  <div class="wrap tools-in">
    <div class="tools-copy">
      <div class="section-head"><h2>Tools in action</h2><p>Open a tool to see the kind of work I do in it. All data shown is invented.</p></div>
      <div class="lp-tabs" role="tablist" aria-label="Choose a tool">
        <button role="tab" aria-selected="true" data-lp="pbi"><b>Power BI</b><span>Dashboards for several audiences</span></button>
        <button role="tab" aria-selected="false" data-lp="xls"><b>Excel</b><span>Trackers that flag problems for you</span></button>
        <button role="tab" aria-selected="false" data-lp="py"><b>Python</b><span>Cleaning exports in seconds</span></button>
      </div>
      <p><a class="btn" href="demo.html">Try the interactive dashboard</a></p>
    </div>
{LAPTOPS}
  </div>
</section>

<section class="section band-sheet">
  <div class="wrap free">
    <div><div class="section-head"><h2>Free templates</h2><p>Checklists and trackers you can use today. No sign-up.</p></div>
      <ul class="plain-links">{res}</ul>
      <p class="after"><a class="btn" href="resources.html">See the full library</a> <a class="text-link" href="downloads/{kit['file']}" download>Download everything ({kit['size']})</a></p></div>
    <div><div class="section-head"><h2>Latest notes</h2><p>Short guides on health data, M&amp;E and IT.</p></div>
      <ul class="plain-links">{nts}</ul>
      <p class="after"><a class="btn" href="community.html">Read all {notes_total} notes</a></p></div>
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="section-head"><h2>What colleagues say</h2></div>
    <div class="say">
      <figure class="say-big"><blockquote>Alhaji has a remarkable ability to turn complex data challenges into simple, workable systems. His Excel dashboards transformed how we track and report health program data every month.</blockquote><figcaption><b>Moses Hopanda Carter</b>Director of Projects, RHCI, Tikonko</figcaption></figure>
      <figure><blockquote>Reliable, fast, and always willing to go the extra mile. Alhaji kept our IT systems running smoothly and trained staff effectively during a critical period for our organization.</blockquote><figcaption><b>Foday Abdulai</b>District Secretary General, SLPP, Bo District</figcaption></figure>
      <figure><blockquote>His networking setup gave us stable Wi-Fi across the entire office floor, something we struggled with for months. Professional, well-documented, and completed on time.</blockquote><figcaption><b>IT client, Bo</b>Office network setup</figcaption></figure>
    </div>
  </div>
</section>

{cta()}'''
