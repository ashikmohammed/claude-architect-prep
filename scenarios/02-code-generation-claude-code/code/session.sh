# A. Multi-file migration: explore, plan, then execute
claude --permission-mode plan
> /map-usages getSession
> Migrate auth from server sessions to JWT. Keep the public
  API of src/auth/index.ts. List each file you will change and why.
  (Claude proposes a plan; you review it, then approve)
# Approving the plan starts editing; the hook formats each edit
> npm test
  3 failed: refresh.test.ts expected 401, received 500
> These 3 tests fail: expected 401 for an expired token, got 500.
  Fix the handler, not the tests. Re-run npm test until all pass.
> /compact keep the migration plan and the list of changed files
git commit -am "Move auth to JWT"

# B. Small, clear fix: no plan mode
claude "paginate() in src/api/list.ts drops the last item when
  total % pageSize == 0. For total=20, pageSize=10 expect 2 full
  pages. Fix it and add that case as a test."
