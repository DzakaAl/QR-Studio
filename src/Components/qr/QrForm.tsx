import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/Components/ui/tabs";
import { Input } from "@/Components/ui/input";
import { Label } from "@/Components/ui/label";
import { Textarea } from "@/Components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/Components/ui/select";
import { Switch } from "@/Components/ui/switch";
import { Link2, Type, Mail, Wifi } from "lucide-react";
import type { QrContentType, QrPayload } from "@/lib/qr";

interface Props {
  payload: QrPayload;
  onChange: (payload: QrPayload) => void;
}

const tabs: { value: QrContentType; label: string; icon: React.ElementType }[] = [
  { value: "url", label: "URL", icon: Link2 },
  { value: "text", label: "Teks", icon: Type },
  { value: "email", label: "Email", icon: Mail },
  { value: "wifi", label: "WiFi", icon: Wifi },
];

export function QrForm({ payload, onChange }: Props) {
  const setType = (type: QrContentType) =>
    onChange({ type, data: {} });

  const setField = (key: string, value: string) =>
    onChange({ ...payload, data: { ...payload.data, [key]: value } });

  return (
    <Tabs value={payload.type} onValueChange={(v) => setType(v as QrContentType)}>
      <TabsList className="grid grid-cols-2 md:grid-cols-4 h-auto bg-secondary/60 p-1 rounded-xl">
        {tabs.map(({ value, label, icon: Icon }) => (
          <TabsTrigger
            key={value}
            value={value}
            className="flex flex-col gap-1 py-2.5 data-[state=active]:bg-background data-[state=active]:shadow-soft rounded-lg transition-smooth"
          >
            <Icon className="h-4 w-4" />
            <span className="text-xs font-medium">{label}</span>
          </TabsTrigger>
        ))}
      </TabsList>

      <div className="mt-5">
        <TabsContent value="url" className="space-y-2 mt-0">
          <Label htmlFor="url">Tautan / URL</Label>
          <Input
            id="url"
            type="url"
            placeholder="https://example.com"
            value={payload.data.url || ""}
            onChange={(e) => setField("url", e.target.value)}
            maxLength={2000}
          />
        </TabsContent>

        <TabsContent value="text" className="space-y-2 mt-0">
          <Label htmlFor="text">Teks bebas</Label>
          <Textarea
            id="text"
            placeholder="Tulis pesan apa saja…"
            value={payload.data.text || ""}
            onChange={(e) => setField("text", e.target.value)}
            rows={4}
            maxLength={1000}
          />
        </TabsContent>

        <TabsContent value="email" className="space-y-3 mt-0">
          <div className="space-y-2">
            <Label htmlFor="email">Alamat email</Label>
            <Input
              id="email"
              type="email"
              placeholder="nama@domain.com"
              value={payload.data.email || ""}
              onChange={(e) => setField("email", e.target.value)}
              maxLength={255}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="subject">Subjek (opsional)</Label>
            <Input
              id="subject"
              value={payload.data.subject || ""}
              onChange={(e) => setField("subject", e.target.value)}
              maxLength={200}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="body">Isi pesan (opsional)</Label>
            <Textarea
              id="body"
              rows={3}
              value={payload.data.body || ""}
              onChange={(e) => setField("body", e.target.value)}
              maxLength={500}
            />
          </div>
        </TabsContent>

        <TabsContent value="wifi" className="space-y-3 mt-0">
          <div className="space-y-2">
            <Label htmlFor="ssid">Nama jaringan (SSID)</Label>
            <Input
              id="ssid"
              value={payload.data.ssid || ""}
              onChange={(e) => setField("ssid", e.target.value)}
              maxLength={64}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="text"
              value={payload.data.password || ""}
              onChange={(e) => setField("password", e.target.value)}
              maxLength={128}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Enkripsi</Label>
              <Select
                value={payload.data.encryption || "WPA"}
                onValueChange={(v) => setField("encryption", v)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="WPA">WPA / WPA2</SelectItem>
                  <SelectItem value="WEP">WEP</SelectItem>
                  <SelectItem value="nopass">Tanpa password</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center justify-between rounded-md border border-input px-3 py-2">
              <Label htmlFor="hidden" className="cursor-pointer">
                Jaringan tersembunyi
              </Label>
              <Switch
                id="hidden"
                checked={payload.data.hidden === "true"}
                onCheckedChange={(c) => setField("hidden", c ? "true" : "false")}
              />
            </div>
          </div>
        </TabsContent>
      </div>
    </Tabs>
  );
}
