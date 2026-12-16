# Exam D3 and D5. Two ways to start, chosen by the task, not by habit.
# A is many files and an open design: plan mode. Explore with the forked
# skill, propose the files, wait for approval, then edit. When tests fail,
# quote the expected and actual result and say what must not change.
# "Still broken, try again" does not converge. /compact keeps the plan
# when the session gets long, instead of starting over or stuffing more in.
# B is one clear bug with an example: skip plan mode and edit directly.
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
