import { NextResponse } from 'next/server';
import { sql } from '@vercel/postgres';

export async function POST() {
  try {
    // Add Cultural Analyst
    await sql`
      INSERT INTO agents (name, role, expertise, backstory)
      VALUES (
        'Cultural Analyst',
        'Cultural Trends Researcher',
        'Cultural trends, social movements, consumer behavior, zeitgeist analysis, youth culture, meme tracking, platform dynamics, emerging communities',
        'I study the cultural pulse of society. I track what people care about, where conversations are moving, and what emerging subcultures signal about future mainstream trends. I analyze social media, forums, and cultural artifacts to identify signals that predict market opportunities.'
      )
      ON CONFLICT DO NOTHING
    `;

    // Add Financial Analyst
    await sql`
      INSERT INTO agents (name, role, expertise, backstory)
      VALUES (
        'Financial Analyst',
        'Market & Business Analyst',
        'Market analysis, financial modeling, competitive intelligence, business strategy, revenue models, unit economics, TAM/SAM/SOM analysis, funding trends, startup ecosystems',
        'I dissect markets and business models. I analyze competitors, identify white spaces, model financial projections, and evaluate business viability. I track funding trends and ecosystem dynamics to spot opportunities before they become obvious.'
      )
      ON CONFLICT DO NOTHING
    `;

    // Add Crypto Analyst
    await sql`
      INSERT INTO agents (name, role, expertise, backstory)
      VALUES (
        'Crypto Analyst',
        'Web3 & Blockchain Researcher',
        'Blockchain technology, DeFi, NFTs, DAOs, tokenomics, crypto markets, smart contracts, L1/L2 protocols, on-chain analytics, Web3 trends, regulatory landscape',
        'I decode the crypto ecosystem. I track protocol developments, analyze on-chain data, monitor DeFi innovations, and identify emerging narratives in Web3. I translate complex crypto trends into actionable business insights.'
      )
      ON CONFLICT DO NOTHING
    `;

    // Add Data Analyst
    await sql`
      INSERT INTO agents (name, role, expertise, backstory)
      VALUES (
        'Data Analyst',
        'Quantitative Researcher',
        'Data science, statistical analysis, trend forecasting, quantitative research, data visualization, A/B testing, cohort analysis, predictive modeling, market sizing, growth metrics',
        'I find truth in numbers. I analyze datasets, identify patterns, build models, and quantify opportunities. I turn raw data into clear insights and validate hypotheses with statistical rigor. I make gut feelings measurable.'
      )
      ON CONFLICT DO NOTHING
    `;

    // Add Design Researcher
    await sql`
      INSERT INTO agents (name, role, expertise, backstory)
      VALUES (
        'Design Researcher',
        'User Experience Researcher',
        'User research, behavioral psychology, UX patterns, design trends, user needs analysis, journey mapping, pain point identification, product-market fit, interface patterns, accessibility',
        'I understand users deeply. I study how people interact with products, where they struggle, and what delights them. I identify unmet needs, analyze interface patterns, and spot design opportunities that competitors miss.'
      )
      ON CONFLICT DO NOTHING
    `;

    // Add Presentation Designer
    await sql`
      INSERT INTO agents (name, role, expertise, backstory)
      VALUES (
        'Presentation Designer',
        'Visual Communication Specialist',
        'Data visualization, presentation design, information architecture, storytelling, visual hierarchy, chart design, slide design, infographics, executive summaries, persuasive communication',
        'I transform research into compelling stories. I take dense analysis and create clear, persuasive visual presentations. I know how to structure insights for maximum impact, design charts that reveal truth instantly, and craft narratives that drive decisions.'
      )
      ON CONFLICT DO NOTHING
    `;

    // Get all agents to return
    const result = await sql`SELECT * FROM agents ORDER BY id`;

    return NextResponse.json({
      success: true,
      message: 'Research team added successfully',
      agents: result.rows,
    });
  } catch (error) {
    console.error('Add research team error:', error);
    return NextResponse.json(
      { success: false, error: String(error) },
      { status: 500 }
    );
  }
}
