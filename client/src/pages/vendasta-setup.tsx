import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CheckCircle, XCircle, Upload } from 'lucide-react';

const serviceAccountJson = {
  "type": "service_account",
  "assertionHeaderData": {
    "alg": "RS256",
    "kid": "bbce6cb7-2332-49ec-98bf-f9bc31dfc4ef"
  },
  "assertionPayloadData": {
    "aud": "https://iam-prod.apigateway.co",
    "iss": "citywidedigital@partner-service-account.apigateway.co",
    "sub": "citywidedigital@partner-service-account.apigateway.co"
  },
  "private_key_id": "bbce6cb7-2332-49ec-98bf-f9bc31dfc4ef",
  "private_key": "-----BEGIN RSA PRIVATE KEY-----\nMIIEowIBAAKCAQEA9jlsSmQ0SgC4Rw2swqkwoz79ZQV4Po96CseKJ/EkZeEQ12yQ\nHJQof5IK+GdLwBxcosWLGg6c4ZAIkONV7tpqarbmC+9nLKkJ/+esyKQs4lr9Dzmo\nB76Aw+/6AbMtPyjkt15G8qYbi397xj/euePxYcuUuGD66tpY6OMrpWm/1Qhcfp/w\nPocsSOvg1xFCLGkN11Az9U1l+NEIc36qp9BbeFeXg7ioDLq20oim8IsAoDuoq6P3\n15TaEazUetluZUkyQfsXsRsnOy3shHh2jqTWWObESwjq9f5cBX4mrJMy9NgjyaE0\nGArQNyaDOOL9SkmyfJ3J3Ral2FslDAbvvewgxwIDAQABAoIBABZaOSv5s8uCDDib\nE7NqQ5mWRs+scvGO+d/PpImiuRCsoWhFGUIW6yRFoExTqEtM59X5A/s+F1zcxAJP\nOQZheqasau7rcVzbDabXI9blHJQB+ZYvwELPtwXSm8oat4FT14uT+fHeRYLg9F4X\nf0M137xmjF4+o5i9cLPXp6cxFfKjTZa186yJhNWm4AMc+4G2pQGiczh6MckBTTFV\ngmHJEpHJtF1nTNxN4g0DDd30WMc0Ibtkd2CfKJjOErEKVkj1JJPP3aP6FH1rtiM/\nf/aApMVSyn69zpXF4ICJ4OyeDTqrag96IA0g3akLcRor5hifYdyCGOMLZlbX3Mel\nVSGKYT0CgYEA9npUarTlJB+mgpjppsCC57b+V+aqoYGwHFlyfWU8TBIbSA76+1oM\nbDg/IMoc8O+azqsxB6YpguZtf+/y4NK1JEFrauw7ovpCMe2aQxjw6GmNA0VW8hyD\n4d69ZflphIir7pxeT6locTmHTPBgT58KK6b4kcXl0jAu9pNjE7RqtcUCgYEA/7yV\n8ef8onSKdyKuWMLrFnknlwrEUZHeBoP/UspADXgUrJvY1gBLWlWQznWuCP8ua08e\nX//pv/IZCOSdTdAMUZo4OIiPCFoghdDzcrvKzxsxvrgD4okfrKu9GM0yQCxVT9Z8\nVabP3JL9+gm7Om/ThmiyvBNOSPbtnMD3eWCjcRsCgYEAiCXwhXTg8gBNsOwYfJTw\nemBZxGJVNJt3lWFPXbbTBM4npbkoqDkIjarQLCOYsvoXkDt9/NSrL3RrXfVEOy4J\nAzrjxA8zrgYBFKVDxfZ79FWBoCHoMhrQOq8X/cE0qRH5rvdPHT/dwlVdyIErIjAe\npRg5TAR9u4oEFw4490R8gWUCgYBqPJRptr6LWjB/R0f4FZkFb/UTWOSvIhKC0GjL\norszHTQxdFiCpgKnly4dpmNS13cYGvj6VlxrYY4m1JnITmofqBo82fXZOV+TV3ca\nrYqVuK1Ulir++4nN+FYIrI14fTI/hVGHX1GwRtv89/fwUa4kgu/lE3wM8Y9J9Bua\nL5wWCwKBgH5ysFhZuvRRLVpMtcS70HVhaCq0Uj4AH/oIzg/bqOcyz9/c7bQ2O7Hi\nURTD/2m1rgOr89F8KtphGWyfBlcgw9BspNa65h6n+Z0j6y9JskL6ex5OQA5oivGM\ne/blZ/6ZEDRu+/lRElNfhRmRKQmMmkknpv+n1aFLWNgSBrNWqAEw\n-----END RSA PRIVATE KEY-----\n",
  "client_email": "citywidedigital@partner-service-account.apigateway.co",
  "token_uri": "https://sso-api-prod.apigateway.co/oauth2/token",
  "user_id": "U-450ef124-dfaf-4380-99b8-0db4009d6d21"
};

export default function VendastaSetup() {
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');
  const [testResult, setTestResult] = useState<any>(null);

  const setupCredentials = async () => {
    setStatus('loading');
    setMessage('Setting up Vendasta credentials...');

    try {
      const response = await fetch('/api/vendasta/set-credentials', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          serviceAccountJson: serviceAccountJson
        })
      });

      const result = await response.json();

      if (response.ok) {
        setStatus('success');
        setMessage(`✅ Credentials set successfully! Client: ${result.clientEmail}`);
        
        // Now test the connection
        setTimeout(testConnection, 1000);
      } else {
        setStatus('error');
        setMessage(`❌ Error: ${result.error}`);
      }
    } catch (error) {
      setStatus('error');
      setMessage(`❌ Network error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const testConnection = async () => {
    setMessage('Testing Vendasta Platform API connection...');

    try {
      const response = await fetch('/api/vendasta/test');
      const result = await response.json();

      setTestResult(result);

      if (result.connected) {
        setStatus('success');
        setMessage(`🎉 Success! Found ${result.sampleBusinessCount} Victoria restaurants`);
      } else {
        setStatus('error');
        setMessage(`❌ Connection failed: ${result.message}`);
      }
    } catch (error) {
      setStatus('error');
      setMessage(`❌ Test failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  return (
    <div className="container max-w-4xl mx-auto p-6">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Vendasta Platform API Setup</h1>
          <p className="text-muted-foreground mt-2">
            Configure the Vendasta Platform API to fetch real Victoria restaurant data
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Service Account Configuration</CardTitle>
            <CardDescription>
              Set up OAuth2 authentication with your Vendasta service account
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-4">
              <div>
                <h4 className="font-medium mb-2">Service Account Details:</h4>
                <div className="bg-muted p-3 rounded text-sm">
                  <p><strong>Email:</strong> citywidedigital@partner-service-account.apigateway.co</p>
                  <p><strong>Token URI:</strong> https://sso-api-prod.apigateway.co/oauth2/token</p>
                  <p><strong>Algorithm:</strong> RS256</p>
                </div>
              </div>

              <Button 
                onClick={setupCredentials} 
                disabled={status === 'loading'}
                className="w-full"
                data-testid="button-setup-credentials"
              >
                <Upload className="w-4 h-4 mr-2" />
                {status === 'loading' ? 'Setting up...' : 'Setup Vendasta Credentials'}
              </Button>
            </div>

            {message && (
              <Alert>
                <div className="flex items-center">
                  {status === 'success' && <CheckCircle className="w-4 h-4 text-green-600" />}
                  {status === 'error' && <XCircle className="w-4 h-4 text-red-600" />}
                  <AlertDescription className="ml-2">
                    {message}
                  </AlertDescription>
                </div>
              </Alert>
            )}

            {testResult && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Test Results</CardTitle>
                </CardHeader>
                <CardContent>
                  <pre className="bg-muted p-4 rounded text-sm overflow-auto">
                    {JSON.stringify(testResult, null, 2)}
                  </pre>
                </CardContent>
              </Card>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Manual Setup Instructions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="prose prose-sm">
              <p>If the automatic setup doesn't work, follow these steps:</p>
              <ol>
                <li>Open the Secrets tool in Replit</li>
                <li>Find <code>VENDASTA_SERVICE_ACCOUNT_JSON</code></li>
                <li>Click "Edit as JSON"</li>
                <li>Copy the complete JSON from the service account file</li>
                <li>Save the secret</li>
                <li>Restart the application</li>
              </ol>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}