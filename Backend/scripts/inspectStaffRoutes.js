const router = require('../routes/staffRoutes');

function listRouteMiddlewares(r) {
  const stack = r.stack || r.router && r.router.stack;
  if (!stack) return console.log('No stack found');

  stack.forEach((layer) => {
    if (layer.route) {
      const path = layer.route.path;
      const methods = Object.keys(layer.route.methods).join(',');
      const handlers = layer.route.stack.map(s => ({ name: s.name || 'anonymous', fnType: typeof s.handle }));
      console.log(`Route ${methods.toUpperCase()} ${path}`);
      handlers.forEach((h, i) => console.log(`  [${i}] ${h.name} (${h.fnType})`));
    }
  });
}

listRouteMiddlewares(router);
