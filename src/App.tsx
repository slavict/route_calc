import { useState, useMemo, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  ThemeProvider,
  createTheme,
  CssBaseline,
  Paper,
  Button,
  ButtonGroup,
  Grid,
  Alert,
  CircularProgress,
} from '@mui/material';
import { RouteMap } from './components/RouteMap';
import { DistancePriceCard } from './components/DistancePriceCard';
import { QRCodeSection } from './components/QRCodeSection';
import type { Point, RouteCoordinates } from './components/RouteMap';
import { fetchRoute } from './utils/routeApi';

const STRIPE_PAYMENT_URL =
  import.meta.env.VITE_STRIPE_PAYMENT_URL || 'https://buy.stripe.com/test';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#1565c0' },
    secondary: { main: '#2e7d32' },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h4: { fontWeight: 700 },
  },
});

function App() {
  const [startPoint, setStartPoint] = useState<Point | null>(null);
  const [endPoint, setEndPoint] = useState<Point | null>(null);
  const [pricePerKm, setPricePerKm] = useState(2.5);
  const [routeCoordinates, setRouteCoordinates] = useState<RouteCoordinates | null>(null);
  const [routeDistanceKm, setRouteDistanceKm] = useState<number>(0);
  const [routeLoading, setRouteLoading] = useState(false);
  const [routeError, setRouteError] = useState<string | null>(null);
  const [editingPoint, setEditingPoint] = useState<'start' | 'end'>('end');

  useEffect(() => {
    if (!startPoint || !endPoint) {
      setRouteCoordinates(null);
      setRouteDistanceKm(0);
      setRouteError(null);
      return;
    }
    let cancelled = false;
    const abort = new AbortController();
    setRouteLoading(true);
    setRouteError(null);
    setRouteCoordinates(null);
    setRouteDistanceKm(0);
    fetchRoute(startPoint.lng, startPoint.lat, endPoint.lng, endPoint.lat, abort.signal)
      .then((result) => {
        if (!cancelled) {
          setRouteCoordinates(result.coordinates);
          setRouteDistanceKm(result.distanceKm);
        }
      })
      .catch((err) => {
        if (!cancelled && err.name !== 'AbortError') {
          setRouteError(err instanceof Error ? err.message : 'Route failed');
          setRouteCoordinates(null);
          setRouteDistanceKm(0);
        }
      })
      .finally(() => {
        if (!cancelled) setRouteLoading(false);
      });
    return () => {
      cancelled = true;
      abort.abort();
    };
  }, [startPoint, endPoint]);

  const totalPrice = useMemo(
    () => Math.round(routeDistanceKm * pricePerKm * 100) / 100,
    [routeDistanceKm, pricePerKm]
  );

  const handlePointSelect = (point: Point, isStart: boolean) => {
    if (isStart) {
      setStartPoint(point);
      if (!endPoint) setEndPoint(null);
    } else {
      setEndPoint(point);
    }
  };

  const handleReset = () => {
    setStartPoint(null);
    setEndPoint(null);
    setRouteCoordinates(null);
    setRouteDistanceKm(0);
    setRouteError(null);
  };

  const hasBothPoints = Boolean(startPoint && endPoint);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box
        sx={{
          minHeight: '100vh',
          background: 'linear-gradient(135deg, #e3f2fd 0%, #f5f5f5 100%)',
          py: 3,
        }}
      >
        <Container maxWidth="lg">
          <Typography
            variant="h4"
            component="h1"
            gutterBottom
            align="center"
            sx={{ fontWeight: 700, color: 'primary.main', mb: 1 }}
          >
            Route Calculator
          </Typography>
          <Typography
            variant="body1"
            align="center"
            color="text.secondary"
            sx={{ mb: 3 }}
          >
            Click on the map to select start and end. We&apos;ll find the
            shortest road route and calculate distance and price.
          </Typography>

          {!import.meta.env.VITE_STRIPE_PAYMENT_URL && (
            <Alert severity="info" sx={{ mb: 2 }}>
              Set <code>VITE_STRIPE_PAYMENT_URL</code> in your .env file to use
              your real Stripe Payment Link. Using placeholder for demo.
            </Alert>
          )}

          <Grid container spacing={3}>
            <Grid size={{ xs: 12, md: 8 }}>
              <Paper elevation={2} sx={{ overflow: 'hidden', borderRadius: 2 }}>
                <Box sx={{ p: 1, bgcolor: 'background.paper', display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
                  <Button
                    size="small"
                    onClick={handleReset}
                    disabled={!startPoint && !endPoint}
                  >
                    Reset
                  </Button>
                  {hasBothPoints && (
                    <ButtonGroup size="small" variant="outlined">
                      <Button
                        onClick={() => setEditingPoint('start')}
                        variant={editingPoint === 'start' ? 'contained' : 'outlined'}
                        color="success"
                      >
                        Change start (A)
                      </Button>
                      <Button
                        onClick={() => setEditingPoint('end')}
                        variant={editingPoint === 'end' ? 'contained' : 'outlined'}
                        color="error"
                      >
                        Change end (B)
                      </Button>
                    </ButtonGroup>
                  )}
                  {routeLoading && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <CircularProgress size={18} />
                      <Typography variant="body2" color="text.secondary">
                        Finding route…
                      </Typography>
                    </Box>
                  )}
                  {routeError && !routeLoading && (
                    <Typography variant="body2" color="error">
                      {routeError}
                    </Typography>
                  )}
                </Box>
                <Box sx={{ height: 450, p: 1, position: 'relative' }}>
                  <RouteMap
                    startPoint={startPoint}
                    endPoint={endPoint}
                    routeCoordinates={routeCoordinates}
                    routeLoading={routeLoading}
                    editingPoint={editingPoint}
                    onPointSelect={handlePointSelect}
                  />
                </Box>
              </Paper>
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <DistancePriceCard
                  distanceKm={routeDistanceKm}
                  pricePerKm={pricePerKm}
                  totalPrice={totalPrice}
                  onPricePerKmChange={setPricePerKm}
                  hasPoints={Boolean(startPoint)}
                  routeLoading={routeLoading}
                />
                <QRCodeSection
                  stripeUrl={STRIPE_PAYMENT_URL}
                  amount={totalPrice}
                  distanceKm={routeDistanceKm}
                  visible={hasBothPoints && totalPrice > 0 && !routeLoading}
                />
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>
    </ThemeProvider>
  );
}

export default App;
