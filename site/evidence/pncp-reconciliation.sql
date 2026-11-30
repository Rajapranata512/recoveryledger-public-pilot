WITH cases AS (
  SELECT source_id FROM read_parquet('RecoveryLedger-Pilot/public-data/curated/cases.parquet')
), scenarios AS (
  SELECT source_id, scenario_id, scenario_is_synthetic, can_execute_stock
  FROM read_parquet('RecoveryLedger-Pilot/public-data/curated/scenarios.parquet')
), per_case AS (
  SELECT source_id, COUNT(*) AS scenario_count FROM scenarios GROUP BY source_id
)
SELECT 'procurement_cases', COUNT(*) FROM cases
UNION ALL SELECT 'synthetic_scenarios', COUNT(*) FROM scenarios
UNION ALL SELECT 'duplicate_case_ids', COUNT(*) - COUNT(DISTINCT source_id) FROM cases
UNION ALL SELECT 'duplicate_scenario_ids', COUNT(*) - COUNT(DISTINCT scenario_id) FROM scenarios
UNION ALL SELECT 'scenarios_without_parent', COUNT(*) FROM scenarios ANTI JOIN cases USING (source_id)
UNION ALL SELECT 'cases_without_exactly_6_scenarios', COUNT(*) FROM cases
  LEFT JOIN per_case USING (source_id) WHERE scenario_count IS DISTINCT FROM 6
UNION ALL SELECT 'scenarios_without_synthetic_label', COUNT(*) FROM scenarios WHERE scenario_is_synthetic IS DISTINCT FROM TRUE
UNION ALL SELECT 'scenarios_without_stock_flag_false', COUNT(*) FROM scenarios WHERE can_execute_stock IS DISTINCT FROM FALSE;
