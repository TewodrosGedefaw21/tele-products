import http from 'http';

const SOCKET_PATH = '/tmp/next.sock';

function request(options, bodyData = null) {
  return new Promise((resolve, reject) => {
    const reqOptions = {
      socketPath: SOCKET_PATH,
      path: options.path,
      method: options.method || 'GET',
      headers: options.headers || {},
    };

    if (bodyData) {
      if (typeof bodyData === 'object') {
        bodyData = JSON.stringify(bodyData);
        reqOptions.headers['Content-Type'] = 'application/json';
      }
      reqOptions.headers['Content-Length'] = Buffer.byteLength(bodyData);
    }

    const req = http.request(reqOptions, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        let json = null;
        try {
          json = JSON.parse(data);
        } catch {}

        resolve({
          status: res.statusCode,
          headers: res.headers,
          data,
          json,
        });
      });
    });

    req.on('error', (err) => reject(err));

    if (bodyData) {
      req.write(bodyData);
    }
    req.end();
  });
}

async function runTests() {
  console.log('🧪 Starting Tele Products E2E Test Suite via Unix Socket...\n');
  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`  ✅ PASS: ${message}`);
      passed++;
    } else {
      console.error(`  ❌ FAIL: ${message}`);
      failed++;
    }
  }

  try {
    // 1. Landing Page Test
    console.log('Test 1: Public Landing Page');
    const homeRes = await request({ path: '/' });
    assert(homeRes.status === 200, 'Landing page returns HTTP 200 OK');
    assert(homeRes.data.includes('Tele Products') || homeRes.data.includes('Tele'), 'Landing page contains Tele Products branding');
    assert(homeRes.data.includes('Connect. Grow. Explore.'), 'Landing page contains official tagline');

    // 2. Products Catalog API
    console.log('\nTest 2: Products Catalog API');
    const prodRes = await request({ path: '/api/products' });
    assert(prodRes.status === 200 && prodRes.json.success, 'Products endpoint returns HTTP 200');
    assert(prodRes.json.products.length >= 5, `Catalog contains ${prodRes.json.products.length} products (expected >= 5)`);
    assert(prodRes.json.products[0].projected_daily_rate > 0, 'Products have positive projected daily rates');

    // 3. Referral Code Existence Check API
    console.log('\nTest 3: Referral Code Existence Check API');
    const validRefCheck = await request({ path: '/api/auth/check-referral?code=TP-ABEBE' });
    assert(validRefCheck.status === 200 && validRefCheck.json.valid === true, 'Existing referral code TP-ABEBE validated successfully');
    assert(validRefCheck.json.referrer_username === 'abebe', 'Referrer username correctly identified');

    const invalidRefCheck = await request({ path: '/api/auth/check-referral?code=TP-NONEXISTENT' });
    assert(invalidRefCheck.status === 200 && invalidRefCheck.json.valid === false, 'Non-existent referral code rejected by check endpoint');

    // 3b. Registration Rejection for Non-Existent Referral Code
    console.log('\nTest 3b: Registration with Invalid Referral Code (Must Reject)');
    const invalidRegRes = await request(
      { path: '/api/auth/register', method: 'POST' },
      {
        full_name: 'Invalid Ref Tester',
        username: `badref_${Date.now().toString().slice(-4)}`,
        email_or_phone: `badref_${Date.now().toString().slice(-4)}@example.com`,
        password: 'Password@123',
        confirm_password: 'Password@123',
        referral_code: 'TP-INVALID-CODE-999',
        terms_accepted: true,
      }
    );
    assert(invalidRegRes.status === 400, 'Registration with non-existent referral code rejected (HTTP 400)');
    assert(invalidRegRes.json.error.includes('does not exist'), 'Clear referral code existence error returned');

    // 3c. User Registration with Valid Referral Code & Referral Code Generation
    console.log('\nTest 3c: User Registration & Auto Referral Code Generation');
    const testUsername = `user_${Date.now().toString().slice(-6)}`;
    const regRes = await request(
      { path: '/api/auth/register', method: 'POST' },
      {
        full_name: 'Biruk Test User',
        username: testUsername,
        email_or_phone: `${testUsername}@example.com`,
        password: 'Password@123',
        confirm_password: 'Password@123',
        referral_code: 'TP-ABEBE',
        terms_accepted: true,
      }
    );
    assert(regRes.status === 200 && regRes.json.success, 'User registration succeeds with HTTP 200');
    assert(regRes.json.user.status === 'PARTIALLY_APPROVED', 'New account status is PARTIALLY_APPROVED');
    assert(regRes.json.user.referral_code && regRes.json.user.referral_code.startsWith('TP-'), 'Unique referral code assigned to new user');

    // Verify the newly generated code is immediately queryable & valid
    const newCodeCheck = await request({ path: `/api/auth/check-referral?code=${regRes.json.user.referral_code}` });
    assert(newCodeCheck.status === 200 && newCodeCheck.json.valid === true, 'Newly generated referral code is active and queryable');

    // Extract cookie
    const rawCookies = regRes.headers['set-cookie'];
    const regCookie = Array.isArray(rawCookies) ? rawCookies.map(c => c.split(';')[0]).join('; ') : '';
    assert(Boolean(regCookie), 'Authentication session cookie set');

    // 4. Verify Welcome Bonus for New User
    console.log('\nTest 4: Bonus Wallet Verification for New User');
    const meRes = await request({ path: '/api/auth/me', headers: { Cookie: regCookie } });
    assert(meRes.json.authenticated === true, 'Authenticated session recognized');
    assert(meRes.json.wallet.promotional_balance === 100, `Signup promotional bonus is 100 ETB (actual: ${meRes.json.wallet.promotional_balance})`);
    assert(meRes.json.wallet.available_balance === 0, 'Available cash balance is 0 ETB (promotional credit isolated)');

    // 5. Partially Approved User Purchase Restriction
    console.log('\nTest 5: Partial Approval Security Gate (Blocked Purchase)');
    const blockedPurchaseRes = await request(
      { path: '/api/products/purchase', method: 'POST', headers: { Cookie: regCookie } },
      { product_id: prodRes.json.products[0].id }
    );
    assert(blockedPurchaseRes.status === 403, 'Partially approved user blocked from product purchase (HTTP 403)');
    assert(blockedPurchaseRes.json.code === 'ACCOUNT_NOT_FULLY_APPROVED', 'Proper compliance error code returned');
    assert(blockedPurchaseRes.json.error.includes('contact our administration team'), 'Prominent Telegram verification guidance returned');

    // 6. Admin Login
    console.log('\nTest 6: Admin Authentication & RBAC');
    const adminLoginRes = await request(
      { path: '/api/auth/login', method: 'POST' },
      { identifier: 'admin', password: 'Admin@12345' }
    );
    assert(adminLoginRes.status === 200 && adminLoginRes.json.user.role === 'admin', 'Admin logged in successfully');
    const rawAdminCookies = adminLoginRes.headers['set-cookie'];
    const adminCookie = Array.isArray(rawAdminCookies) ? rawAdminCookies.map(c => c.split(';')[0]).join('; ') : '';

    // 7. Admin Metrics
    console.log('\nTest 7: Admin Dashboard Metrics');
    const metricsRes = await request({ path: '/api/admin/metrics', headers: { Cookie: adminCookie } });
    assert(metricsRes.status === 200 && metricsRes.json.success, 'Admin metrics API accessible to admin');
    assert(metricsRes.json.metrics.users.total_users >= 4, `Admin sees total users: ${metricsRes.json.metrics.users.total_users}`);

    // 8. Admin Full Approval of New User & Referral Bonus Activation
    console.log('\nTest 8: Admin User Approval & Functional Referral Bonus Workflow');
    const preApproveRefs = await request({ path: '/api/admin/referrals', headers: { Cookie: adminCookie } });
    const pendingRef = preApproveRefs.json.referrals.find((r) => r.referred_user_id === regRes.json.user.id);
    assert(pendingRef && pendingRef.status === 'Pending review' && pendingRef.reward_credited === false, 'Referral bonus held as Pending review before user approval');

    const approveRes = await request(
      { path: '/api/admin/users', method: 'PATCH', headers: { Cookie: adminCookie } },
      {
        user_id: regRes.json.user.id,
        action: 'CHANGE_STATUS',
        status: 'FULLY_APPROVED',
        reason: 'Automated E2E compliance check passed',
      }
    );
    assert(approveRes.status === 200 && approveRes.json.success, 'Admin approves user to FULLY_APPROVED');

    // Verify user is now FULLY_APPROVED
    const userUpdatedRes = await request({ path: '/api/auth/me', headers: { Cookie: regCookie } });
    assert(userUpdatedRes.json.user.status === 'FULLY_APPROVED', 'User session reflects FULLY_APPROVED status');

    // Verify referral relationship became Approved & reward_credited = true
    const postApproveRefs = await request({ path: '/api/admin/referrals', headers: { Cookie: adminCookie } });
    const approvedRef = postApproveRefs.json.referrals.find((r) => r.referred_user_id === regRes.json.user.id);
    assert(approvedRef && approvedRef.status === 'Approved' && approvedRef.reward_credited === true, 'Referral bonus activated & credited upon user approval');

    // 9. Fully Approved User Login: Abebe
    console.log('\nTest 9: Fully Approved User Flow (Abebe)');
    const abebeLoginRes = await request(
      { path: '/api/auth/login', method: 'POST' },
      { identifier: 'abebe', password: 'User@12345' }
    );
    assert(abebeLoginRes.status === 200, 'Abebe logged in successfully');
    const rawAbebeCookies = abebeLoginRes.headers['set-cookie'];
    const abebeCookie = Array.isArray(rawAbebeCookies) ? rawAbebeCookies.map(c => c.split(';')[0]).join('; ') : '';

    // Abebe Dashboard
    const abebeDashRes = await request({ path: '/api/dashboard', headers: { Cookie: abebeCookie } });
    assert(abebeDashRes.json.success && abebeDashRes.json.balances.available_balance > 0, `Abebe has available balance: ${abebeDashRes.json.balances.available_balance} ETB`);
    assert(abebeDashRes.json.chart_data.length >= 7, `Abebe has earnings chart data (${abebeDashRes.json.chart_data.length} data points)`);

    // 10. Product Purchase Execution
    console.log('\nTest 10: Product Purchase Execution with Available Balance');
    const targetProduct = prodRes.json.products.find((p) => p.price <= abebeDashRes.json.balances.available_balance) || prodRes.json.products[0];
    const initialBal = abebeDashRes.json.balances.available_balance;

    const purchaseRes = await request(
      { path: '/api/products/purchase', method: 'POST', headers: { Cookie: abebeCookie } },
      { product_id: targetProduct.id }
    );
    assert(purchaseRes.status === 200 && purchaseRes.json.success, `Successfully purchased ${targetProduct.name}`);
    assert(purchaseRes.json.new_balance === initialBal - targetProduct.price, 'Wallet available balance correctly debited');

    // 11. User Portfolio Verification
    console.log('\nTest 11: Portfolio Tracking');
    const portfolioRes = await request({ path: '/api/my-products', headers: { Cookie: abebeCookie } });
    assert(portfolioRes.json.success && portfolioRes.json.purchases.length > 0, `Portfolio shows ${portfolioRes.json.purchases.length} purchased nodes`);
    const purchasedItem = portfolioRes.json.purchases.find((p) => p.id === purchaseRes.json.purchase_id);
    assert(Boolean(purchasedItem), 'Newly purchased node appears in user portfolio');
    assert(purchasedItem.status === 'Active', 'New node status is Active');
    assert(purchasedItem.total_daily_payout > purchasedItem.projected_daily_earnings, '24h payout includes daily earning + daily capital credit');
    assert(Boolean(purchasedItem.next_payout_at), 'Next 24h payout timestamp scheduled');

    // 12. Daily Earnings Simulation Engine Execution
    console.log('\nTest 12: Daily Earnings Simulation Engine');
    const simRes = await request(
      { path: '/api/simulation/run', method: 'POST', headers: { Cookie: adminCookie } },
      {}
    );
    assert(simRes.status === 200 && simRes.json.success, 'Simulation engine runs successfully');
    console.log(`    Result: ${simRes.json.message}`);

    // Test duplicate simulation protection on same date
    const dupSimRes = await request(
      { path: '/api/simulation/run', method: 'POST', headers: { Cookie: adminCookie } },
      {}
    );
    assert(dupSimRes.json.processedCount === 0, 'Duplicate simulation run on same date processes 0 duplicates');

    // 13. Withdrawal Submission & Minimum Threshold
    console.log('\nTest 13: Withdrawal Flow & Rules');
    // Test below minimum withdrawal threshold
    const lowWdRes = await request(
      { path: '/api/withdrawals', method: 'POST', headers: { Cookie: abebeCookie } },
      {
        amount: 500,
        payment_method: 'Telebirr',
        account_number: '+251911223344',
        account_name: 'Abebe Bikila',
      }
    );
    assert(lowWdRes.status === 400, 'Withdrawal below 2,000 ETB minimum is rejected (HTTP 400)');

    // Test valid withdrawal of 2,000 ETB
    const validWdRes = await request(
      { path: '/api/withdrawals', method: 'POST', headers: { Cookie: abebeCookie } },
      {
        amount: 2000,
        payment_method: 'Telebirr',
        account_number: '+251911223344',
        account_name: 'Abebe Bikila',
      }
    );
    assert(validWdRes.status === 200 && validWdRes.json.success, 'Valid withdrawal of 2,000 ETB submitted successfully');

    // 14. Admin Withdrawal Review & Refund Flow
    console.log('\nTest 14: Admin Withdrawal Review (Rejection with Refund)');
    const rejectRes = await request(
      { path: '/api/admin/withdrawals', method: 'PATCH', headers: { Cookie: adminCookie } },
      {
        withdrawal_id: validWdRes.json.withdrawal_id,
        new_status: 'Rejected',
        rejection_reason: 'Account name verification mismatch for test',
      }
    );
    assert(rejectRes.status === 200 && rejectRes.json.success, 'Admin rejects withdrawal with documented reason');

    // Verify refund credited back to Abebe
    const postRefundRes = await request({ path: '/api/wallet', headers: { Cookie: abebeCookie } });
    const refundTx = postRefundRes.json.transactions.find((tx) => tx.type === 'refund');
    assert(Boolean(refundTx), 'Refund transaction recorded in user ledger');

    // 15. Dynamic Settings Update
    console.log('\nTest 15: Dynamic Platform Settings');
    const updateSettingsRes = await request(
      { path: '/api/admin/settings', method: 'PUT', headers: { Cookie: adminCookie } },
      {
        settings: {
          telegram_admin_username: 'TELE_PRODUCTS_ADMIN',
          platform_name: 'Tele Products',
        },
      }
    );
    assert(updateSettingsRes.status === 200 && updateSettingsRes.json.success, 'Admin settings updated dynamically');

    // 16. Admin URL IDOR & RBAC Enforcement
    console.log('\nTest 16: Admin URL IDOR & RBAC Protection');
    const unauthAdminPage = await request({ path: '/admin' });
    assert(unauthAdminPage.status === 307 || unauthAdminPage.status === 302, 'Unauthenticated /admin is redirected');

    const unauthAdminApi = await request({ path: '/api/admin/metrics' });
    assert(unauthAdminApi.status === 401 || unauthAdminApi.status === 403, 'Unauthenticated /api/admin/metrics is blocked');

    const userAdminPage = await request({ path: '/admin', headers: { Cookie: abebeCookie } });
    assert(
      (userAdminPage.status === 307 || userAdminPage.status === 302) &&
        String(userAdminPage.headers?.location || '').includes('/dashboard'),
      'Regular user visiting /admin is redirected to /dashboard (no IDOR)'
    );

    const userAdminApi = await request({ path: '/api/admin/users', headers: { Cookie: abebeCookie } });
    assert(userAdminApi.status === 403, 'Regular user calling /api/admin/users receives HTTP 403');

    const adminAdminPage = await request({ path: '/admin', headers: { Cookie: adminCookie } });
    assert(adminAdminPage.status === 200, 'Admin user can access /admin (HTTP 200)');

    const adminDashPage = await request({ path: '/dashboard', headers: { Cookie: adminCookie } });
    assert(
      (adminDashPage.status === 307 || adminDashPage.status === 302) &&
        String(adminDashPage.headers?.location || '').includes('/admin'),
      'Admin visiting /dashboard is redirected to /admin'
    );

    console.log(`\n================================`);
    console.log(`🎉 TEST SUITE COMPLETE: ${passed} PASSED, ${failed} FAILED`);
    console.log(`================================\n`);

    if (failed > 0) {
      process.exit(1);
    }
  } catch (err) {
    console.error('Fatal test runner error:', err);
    process.exit(1);
  }
}

runTests();
